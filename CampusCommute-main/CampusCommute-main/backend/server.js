const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const db = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'campuscommute_secret_2024';

const authMiddleware = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ message: 'No token' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

/* ================= AUTH ================= */

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, userType, department, phone, registrationNumber } = req.body;

    if (!email.endsWith('@iare.ac.in')) {
      return res.status(400).json({ message: 'Use @iare.ac.in email only' });
    }

    const [exists] = await db.promise().query(
      'SELECT id FROM users WHERE email=?',
      [email]
    );

    if (exists.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const [result] = await db.promise().query(
      `INSERT INTO users (name, email, password, role, department, phone, registration_number)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, email, hashed, userType, department, phone, registrationNumber || null]
    );

    const [newUser] = await db.promise().query(
      'SELECT id, name, email, role, department, phone FROM users WHERE id=?',
      [result.insertId]
    );

    const token = jwt.sign(
      { user: { id: newUser[0].id, email: newUser[0].email, userType: newUser[0].role } },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user: newUser[0], message: 'Registration successful' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.promise().query(
      'SELECT * FROM users WHERE email=?',
      [email]
    );

    if (!rows.length) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { user: { id: user.id, email: user.email, userType: user.role } },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    delete user.password;
    res.json({ token, user, message: 'Login successful' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      'SELECT id, name, email, role, department, phone, registration_number FROM users WHERE id=?',
      [req.user.id]
    );
    
    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/* ================= RIDES ================= */

// Get all active rides
app.get('/api/rides', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT r.*, u.name as driver_name, u.role as driver_role, 
             u.department as driver_department, u.phone as driver_phone
      FROM rides r 
      JOIN users u ON r.driver_id = u.id
      WHERE r.status = 'active'
      ORDER BY r.departure_time ASC
    `);

    res.json(rows.map(r => ({
      id: r.id,
      driverId: r.driver_id,
      origin: { 
        address: r.origin_address, 
        coordinates: { lat: r.origin_lat, lng: r.origin_lng }
      },
      destination: { 
        address: r.destination_address, 
        coordinates: { lat: r.destination_lat, lng: r.destination_lng }
      },
      departureTime: r.departure_time,
      availableSeats: r.available_seats,
      currentOccupancy: r.current_occupancy,
      pricePerSeat: r.price_per_seat,
      status: r.status,
      driver: {
        id: r.driver_id,
        name: r.driver_name,
        role: r.driver_role,
        department: r.driver_department,
        phone: r.driver_phone
      }
    })));
  } catch (error) {
    console.error('Get rides error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single ride with details
app.get('/api/rides/:id', authMiddleware, async (req, res) => {
  try {
    const rideId = req.params.id;
    
    // Get ride details
    const [rides] = await db.promise().query(`
      SELECT r.*, u.name as driver_name, u.role as driver_role, 
             u.department as driver_department, u.phone as driver_phone
      FROM rides r 
      JOIN users u ON r.driver_id = u.id
      WHERE r.id = ?
    `, [rideId]);

    if (!rides.length) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    const ride = rides[0];
    
    // Get ride requests for this ride
    const [requests] = await db.promise().query(`
      SELECT rr.*, u.name as passenger_name, u.role as passenger_role,
             u.department as passenger_department, u.phone as passenger_phone
      FROM ride_requests rr
      JOIN users u ON rr.passenger_id = u.id
      WHERE rr.ride_id = ?
      ORDER BY rr.created_at DESC
    `, [rideId]);

    // Get accepted passengers
    const [accepted] = await db.promise().query(`
      SELECT passenger_id FROM ride_requests 
      WHERE ride_id = ? AND status = 'accepted'
    `, [rideId]);

    const response = {
      id: ride.id,
      driverId: ride.driver_id,
      origin: { 
        address: ride.origin_address, 
        coordinates: { lat: ride.origin_lat, lng: ride.origin_lng }
      },
      destination: { 
        address: ride.destination_address, 
        coordinates: { lat: ride.destination_lat, lng: ride.destination_lng }
      },
      departureTime: ride.departure_time,
      availableSeats: ride.available_seats,
      currentOccupancy: ride.current_occupancy,
      pricePerSeat: ride.price_per_seat,
      status: ride.status,
      driver: {
        id: ride.driver_id,
        name: ride.driver_name,
        role: ride.driver_role,
        department: ride.department,
        phone: ride.driver_phone
      },
      requests: requests.map(req => ({
        id: req.id,
        passengerId: req.passenger_id,
        passenger: {
          id: req.passenger_id,
          name: req.passenger_name,
          role: req.passenger_role,
          department: req.passenger_department,
          phone: req.passenger_phone
        },
        pickupAddress: req.pickup_address,
        status: req.status,
        createdAt: req.created_at
      })),
      acceptedPassengers: accepted.map(a => a.passenger_id)
    };

    res.json(response);
  } catch (error) {
    console.error('Get ride details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a ride
app.post('/api/rides', authMiddleware, async (req, res) => {
  try {
    const { origin, destination, departureTime, availableSeats, pricePerSeat } = req.body;

    // Validation
    if (!origin?.address || !destination?.address || !departureTime || !availableSeats) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const [result] = await db.promise().query(
      `INSERT INTO rides 
       (driver_id, origin_address, origin_lat, origin_lng,
        destination_address, destination_lat, destination_lng,
        departure_time, available_seats, current_occupancy, price_per_seat, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'active')`,
      [
        req.user.id,
        origin.address, 
        origin.coordinates?.lat || 17.448, 
        origin.coordinates?.lng || 78.391,
        destination.address, 
        destination.coordinates?.lat || 17.448, 
        destination.coordinates?.lng || 78.391,
        departureTime, 
        availableSeats, 
        pricePerSeat || 0
      ]
    );

    // Get the created ride with driver info
    const [rides] = await db.promise().query(`
      SELECT r.*, u.name as driver_name, u.role as driver_role, 
             u.department as driver_department
      FROM rides r 
      JOIN users u ON r.driver_id = u.id
      WHERE r.id = ?
    `, [result.insertId]);

    res.status(201).json({ 
      ride: rides[0],
      message: 'Ride created successfully!' 
    });
  } catch (error) {
    console.error('Create ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ================= REQUEST TO JOIN RIDE ================= */

// NEW: Request to join a ride
app.post('/api/rides/request-join', authMiddleware, async (req, res) => {
  try {
    const { rideId, passengerId } = req.body;
    
    if (!rideId || !passengerId) {
      return res.status(400).json({ message: 'rideId and passengerId are required' });
    }

    // Check if ride exists and is active
    const [rides] = await db.promise().query(
      'SELECT * FROM rides WHERE id = ? AND status = "active"',
      [rideId]
    );

    if (!rides.length) {
      return res.status(404).json({ message: 'Ride not found or not active' });
    }

    const ride = rides[0];

    // Check if user is the driver
    if (ride.driver_id === passengerId) {
      return res.status(400).json({ message: 'Cannot request your own ride' });
    }

    // Check available seats
    if (ride.current_occupancy >= ride.available_seats) {
      return res.status(400).json({ message: 'No seats available' });
    }

    // Check if request already exists
    const [existing] = await db.promise().query(
      'SELECT * FROM ride_requests WHERE ride_id = ? AND passenger_id = ?',
      [rideId, passengerId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Request already sent' });
    }

    // Create ride request
    const [result] = await db.promise().query(
      `INSERT INTO ride_requests (ride_id, passenger_id, pickup_address, status)
       VALUES (?, ?, ?, 'requested')`,
      [rideId, passengerId, req.body.pickupAddress || 'Will coordinate with driver']
    );

    // Get passenger details for notification
    const [passenger] = await db.promise().query(
      'SELECT name, role, department FROM users WHERE id = ?',
      [passengerId]
    );

    // Get the created request
    const [newRequest] = await db.promise().query(
      'SELECT * FROM ride_requests WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({ 
      success: true,
      message: 'Ride request sent successfully!',
      request: {
        id: newRequest[0].id,
        rideId: newRequest[0].ride_id,
        passengerId: newRequest[0].passenger_id,
        passengerName: passenger[0]?.name,
        pickupAddress: newRequest[0].pickup_address,
        status: newRequest[0].status,
        createdAt: newRequest[0].created_at
      }
    });

  } catch (error) {
    console.error('Request join error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Existing request endpoint (for backward compatibility)
app.post('/api/rides/:id/request', authMiddleware, async (req, res) => {
  try {
    const rideId = req.params.id;
    const passengerId = req.user.id;
    const { pickupPoint } = req.body;

    // Check if ride exists and is active
    const [rides] = await db.promise().query(
      'SELECT * FROM rides WHERE id = ? AND status = "active"',
      [rideId]
    );

    if (!rides.length) {
      return res.status(404).json({ message: 'Ride not found or not active' });
    }

    const ride = rides[0];

    // Check if user is the driver
    if (ride.driver_id === passengerId) {
      return res.status(400).json({ message: 'Cannot request your own ride' });
    }

    // Check available seats
    if (ride.current_occupancy >= ride.available_seats) {
      return res.status(400).json({ message: 'No seats available' });
    }

    // Check if request already exists
    const [existing] = await db.promise().query(
      'SELECT * FROM ride_requests WHERE ride_id = ? AND passenger_id = ?',
      [rideId, passengerId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'You have already requested this ride' });
    }

    // Create ride request
    const [result] = await db.promise().query(
      `INSERT INTO ride_requests (ride_id, passenger_id, pickup_address, status)
       VALUES (?, ?, ?, 'requested')`,
      [rideId, passengerId, pickupPoint?.address || 'Will coordinate with driver']
    );

    res.status(201).json({ 
      message: 'Ride request sent successfully!',
      requestId: result.insertId
    });

  } catch (error) {
    console.error('Request ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Accept/Reject ride request
app.put('/api/rides/request/:requestId', authMiddleware, async (req, res) => {
  try {
    const { action } = req.body; // 'accept' or 'reject'
    const requestId = req.params.requestId;

    // Get request with ride details
    const [requests] = await db.promise().query(`
      SELECT rr.*, r.driver_id, r.available_seats, r.current_occupancy
      FROM ride_requests rr 
      JOIN rides r ON rr.ride_id = r.id
      WHERE rr.id = ?
    `, [requestId]);

    if (!requests.length) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const request = requests[0];

    // Check if user is the driver
    if (request.driver_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (action === 'accept') {
      // Check available seats
      if (request.current_occupancy >= request.available_seats) {
        return res.status(400).json({ message: 'No seats available' });
      }

      // Update request status
      await db.promise().query(
        `UPDATE ride_requests SET status = 'accepted' WHERE id = ?`,
        [requestId]
      );

      // Update ride occupancy
      await db.promise().query(
        `UPDATE rides SET current_occupancy = current_occupancy + 1 WHERE id = ?`,
        [request.ride_id]
      );

      return res.json({ 
        message: 'Request accepted successfully!',
        requestId: request.id 
      });
    }

    if (action === 'reject') {
      // Update request status
      await db.promise().query(
        `UPDATE ride_requests SET status = 'rejected' WHERE id = ?`,
        [requestId]
      );

      return res.json({ 
        message: 'Request rejected',
        requestId: request.id 
      });
    }

    res.status(400).json({ message: 'Invalid action' });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's rides and requests
app.get('/api/users/my-rides', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Rides user is driving
    const [drivingRides] = await db.promise().query(`
      SELECT r.*, 
             (SELECT COUNT(*) FROM ride_requests rr WHERE rr.ride_id = r.id AND rr.status = 'requested') as pending_requests
      FROM rides r
      WHERE r.driver_id = ?
      ORDER BY r.departure_time DESC
    `, [userId]);

    // Rides user has requested
    const [requestedRides] = await db.promise().query(`
      SELECT rr.*, r.*, u.name as driver_name, u.phone as driver_phone
      FROM ride_requests rr
      JOIN rides r ON rr.ride_id = r.id
      JOIN users u ON r.driver_id = u.id
      WHERE rr.passenger_id = ?
      ORDER BY rr.created_at DESC
    `, [userId]);

    res.json({
      drivingRides,
      requestedRides
    });
  } catch (error) {
    console.error('Get user rides error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'CampusCommute API is running!',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 API: http://localhost:${PORT}`);
  console.log(`✅ Health: http://localhost:${PORT}/api/health`);
});