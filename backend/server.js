const express = require('express');
const cors = require('cors');
const Web3 = require('web3');
const nodemailer = require('nodemailer');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const Joi = require('joi');

require('dotenv').config();

// Import custom modules
const { supabase, initializeDatabases, redisClient } = require('./config/database');
const { authenticateToken, authorizeRoles, adminOnly, ownerOrAdmin } = require('./middleware/auth');
const { generalLimiter, authLimiter, bookingLimiter, securityMiddleware, loggingMiddleware, errorHandler, validateRequest } = require('./middleware/security');
const { WarehouseDocument, UserActivity, ChatSupport, SystemAnalytics } = require('./models/mongodb');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize databases
initializeDatabases();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(securityMiddleware);
app.use(loggingMiddleware);
app.use('/api', generalLimiter);

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join('uploads', req.user?.id || 'temp');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, PDFs, and documents are allowed.'));
    }
  }
});

// Web3 setup for blockchain simulation
const web3 = new Web3(process.env.GANACHE_URL || 'http://127.0.0.1:8545');

// Email setup
let emailTransporter = null;
try {
  emailTransporter = nodemailer.createTransporter({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
} catch (error) {
  console.warn('Email service configuration failed:', error.message);
}

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  name: Joi.string().min(2).required(),
  phone: Joi.string().pattern(/^[+]?[1-9][\d\-\(\)\s]+$/).required(),
  role: Joi.string().valid('owner', 'seeker').required(),
  companyName: Joi.string().optional(),
  businessType: Joi.string().optional()
});

const bookingSchema = Joi.object({
  warehouseId: Joi.string().uuid().required(),
  blockIds: Joi.array().items(Joi.string().uuid()).required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref('startDate')).required(),
  businessName: Joi.string().optional(),
  specialRequirements: Joi.array().items(Joi.string()).optional()
});

// Enhanced Blockchain service
class BlockchainService {
  constructor() {
    this.web3 = web3;
    this.account = null;
    this.contractAddress = process.env.CONTRACT_ADDRESS || '0x1234567890123456789012345678901234567890';
    this.initialize();
  }

  async initialize() {
    try {
      const accounts = await this.web3.eth.getAccounts();
      this.account = accounts[0] || '0x0000000000000000000000000000000000000000';
      console.log('✅ Blockchain initialized with account:', this.account);
    } catch (error) {
      console.warn('⚠️  Blockchain initialization failed, using simulation mode');
      this.account = '0x0000000000000000000000000000000000000000';
    }
  }

  async createBookingTransaction(bookingData) {
    try {
      const transactionData = {
        from: this.account,
        to: this.contractAddress,
        value: this.web3.utils.toWei((bookingData.totalAmount / 100000).toString(), 'ether'), // Convert to ETH
        data: this.web3.utils.toHex(JSON.stringify({
          warehouseId: bookingData.warehouseId,
          seekerId: bookingData.seekerId,
          ownerId: bookingData.ownerId,
          blockIds: bookingData.blockIds,
          totalAmount: bookingData.totalAmount,
          startDate: bookingData.startDate,
          endDate: bookingData.endDate,
          timestamp: Date.now(),
          nonce: Math.random().toString(36).substr(2, 9)
        })),
        gas: 200000,
        gasPrice: this.web3.utils.toWei('20', 'gwei')
      };

      // Simulate blockchain transaction
      const txHash = this.web3.utils.keccak256(JSON.stringify(transactionData));
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
      
      console.log('🔗 Blockchain transaction created:', {
        txHash,
        bookingId: bookingData.id,
        amount: bookingData.totalAmount
      });

      return {
        txHash,
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
        gasUsed: Math.floor(Math.random() * 100000) + 50000,
        status: 'confirmed',
        confirmations: 6
      };
    } catch (error) {
      console.error('❌ Blockchain transaction failed:', error);
      return {
        txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'failed',
        error: error.message
      };
    }
  }

  async verifyTransaction(txHash) {
    try {
      // Simulate verification delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      // Simulate occasional failures for realism
      const success = Math.random() > 0.05; // 95% success rate
      
      return {
        isValid: success,
        txHash,
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
        confirmations: Math.floor(Math.random() * 12) + 6,
        status: success ? 'confirmed' : 'failed',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ Transaction verification failed:', error);
      return {
        isValid: false,
        status: 'failed',
        error: error.message
      };
    }
  }

  async getTransactionHistory(address) {
    try {
      // Simulate transaction history
      const mockHistory = Array.from({ length: 10 }, (_, i) => ({
        txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
        timestamp: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        value: (Math.random() * 100).toFixed(2),
        status: Math.random() > 0.1 ? 'confirmed' : 'failed'
      }));

      return mockHistory;
    } catch (error) {
      console.error('❌ Transaction history fetch failed:', error);
      return [];
    }
  }
}

const blockchainService = new BlockchainService();

// Enhanced Notification service
class NotificationService {
  async sendEmail(to, subject, html, attachments = []) {
    try {
      if (!emailTransporter) {
        console.warn('Email service not configured');
        return { success: false, error: 'Email service not configured' };
      }

      const mailOptions = {
        from: `SmartSpace <${process.env.EMAIL_USER}>`,
        to,
        subject: `[SmartSpace] ${subject}`,
        html,
        attachments
      };

      const result = await emailTransporter.sendMail(mailOptions);
      console.log('📧 Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Email sending failed:', error);
      return { success: false, error: error.message };
    }
  }

  async sendWhatsApp(to, message) {
    try {
      if (!process.env.WHATSAPP_API_KEY || !process.env.WHATSAPP_PHONE_ID) {
        console.warn('WhatsApp API not configured');
        return { success: false, error: 'WhatsApp API not configured' };
      }

      const response = await axios.post(
        `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to.replace(/[^\d]/g, ''), // Remove non-numeric characters
          type: 'text',
          text: { body: message }
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.WHATSAPP_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('📱 WhatsApp message sent successfully');
      return { success: true, messageId: response.data.messages[0].id };
    } catch (error) {
      console.error('❌ WhatsApp sending failed:', error);
      return { success: false, error: error.message };
    }
  }

  async createNotification(userId, title, message, type = 'general', data = null) {
    try {
      if (supabase) {
        const { data: notification, error } = await supabase
          .from('notifications')
          .insert([{
            user_id: userId,
            title,
            message,
            type,
            data
          }])
          .select()
          .single();

        if (error) throw error;
        return notification;
      }
      return null;
    } catch (error) {
      console.error('❌ Notification creation failed:', error);
      return null;
    }
  }

  async sendBookingConfirmation(booking, user, warehouse) {
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .details { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #4F46E5; }
          .footer { text-align: center; margin-top: 30px; color: #666; }
          .button { background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Booking Confirmed!</h1>
            <p>Your warehouse space is now reserved</p>
          </div>
          
          <div class="content">
            <p>Dear ${user.name},</p>
            <p>Great news! Your warehouse booking has been successfully confirmed and secured on the blockchain.</p>
            
            <div class="details">
              <h3>📋 Booking Details</h3>
              <p><strong>Booking ID:</strong> ${booking.id}</p>
              <p><strong>Warehouse:</strong> ${warehouse.name}</p>
              <p><strong>Location:</strong> ${warehouse.city}, ${warehouse.state}</p>
              <p><strong>Blocks Reserved:</strong> ${booking.total_blocks}</p>
              <p><strong>Total Area:</strong> ${booking.total_area} sq ft</p>
              <p><strong>Duration:</strong> ${new Date(booking.start_date).toLocaleDateString()} to ${new Date(booking.end_date).toLocaleDateString()}</p>
              <p><strong>Total Amount:</strong> ₹${booking.total_amount.toLocaleString()}</p>
              <p><strong>Status:</strong> <span style="color: #10B981; font-weight: bold;">CONFIRMED</span></p>
              ${booking.blockchain_tx_id ? `<p><strong>Blockchain TX:</strong> <code>${booking.blockchain_tx_id}</code></p>` : ''}
            </div>

            <div class="details">
              <h3>📞 Next Steps</h3>
              <ul>
                <li>You'll receive warehouse access details via email within 24 hours</li>
                <li>Contact the warehouse owner for specific entry instructions</li>
                <li>Keep this confirmation for your records</li>
                <li>Payment receipt will be sent separately</li>
              </ul>
            </div>

            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/seeker" class="button">View Booking Details</a>
            </div>
          </div>

          <div class="footer">
            <p>Need help? Contact us at support@smartspace.in or +91-1800-123-4567</p>
            <p><small>This is an automated message from SmartSpace. Please do not reply to this email.</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const whatsappMessage = `🎉 *Booking Confirmed - SmartSpace*

Hi ${user.name}! 👋

Your warehouse booking is now confirmed:

📍 *${warehouse.name}*
🏢 ${warehouse.city}, ${warehouse.state}
📦 ${booking.total_blocks} blocks (${booking.total_area} sq ft)
📅 ${new Date(booking.start_date).toLocaleDateString()} - ${new Date(booking.end_date).toLocaleDateString()}
💰 ₹${booking.total_amount.toLocaleString()}
🆔 Booking ID: ${booking.id}

${booking.blockchain_tx_id ? `🔗 Blockchain TX: ${booking.blockchain_tx_id}` : ''}

Access details will be shared within 24 hours. 

Thank you for choosing SmartSpace! 🚀

Need help? Reply to this message or visit ${process.env.FRONTEND_URL}`;

    // Send notifications
    const [emailResult, whatsappResult] = await Promise.all([
      this.sendEmail(user.email, 'Booking Confirmation', emailHtml),
      this.sendWhatsApp(user.phone, whatsappMessage),
      this.createNotification(
        user.id,
        'Booking Confirmed',
        `Your booking at ${warehouse.name} has been confirmed. Booking ID: ${booking.id}`,
        'booking',
        { bookingId: booking.id, warehouseId: warehouse.id }
      )
    ]);

    return { email: emailResult, whatsapp: whatsappResult };
  }

  async sendOwnerNotification(booking, owner, warehouse) {
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #059669; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .details { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #059669; }
          .button { background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 New Booking Received!</h1>
            <p>Your warehouse space has been booked</p>
          </div>
          
          <div class="content">
            <p>Dear ${owner.name},</p>
            <p>Congratulations! You've received a new booking for your warehouse.</p>
            
            <div class="details">
              <h3>📋 Booking Details</h3>
              <p><strong>Booking ID:</strong> ${booking.id}</p>
              <p><strong>Warehouse:</strong> ${warehouse.name}</p>
              <p><strong>Customer:</strong> ${booking.business_name || 'N/A'}</p>
              <p><strong>Blocks Booked:</strong> ${booking.total_blocks}</p>
              <p><strong>Duration:</strong> ${new Date(booking.start_date).toLocaleDateString()} to ${new Date(booking.end_date).toLocaleDateString()}</p>
              <p><strong>Revenue:</strong> ₹${booking.total_amount.toLocaleString()}</p>
            </div>

            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/owner" class="button">Manage Booking</a>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const whatsappMessage = `💰 *New Booking - SmartSpace*

Hi ${owner.name}! 

You've received a new booking:

🏢 *${warehouse.name}*
📦 ${booking.total_blocks} blocks booked
📅 ${new Date(booking.start_date).toLocaleDateString()} - ${new Date(booking.end_date).toLocaleDateString()}
💰 Revenue: ₹${booking.total_amount.toLocaleString()}
🆔 Booking ID: ${booking.id}

Please prepare the space and provide access details to the customer.

Manage booking: ${process.env.FRONTEND_URL}/owner`;

    // Send notifications
    const [emailResult, whatsappResult] = await Promise.all([
      this.sendEmail(owner.email, 'New Booking Received', emailHtml),
      this.sendWhatsApp(owner.phone, whatsappMessage),
      this.createNotification(
        owner.id,
        'New Booking Received',
        `New booking for ${warehouse.name}. Revenue: ₹${booking.total_amount.toLocaleString()}`,
        'booking',
        { bookingId: booking.id, warehouseId: warehouse.id }
      )
    ]);

    return { email: emailResult, whatsapp: whatsappResult };
  }
}

const notificationService = new NotificationService();

// Cache service using Redis
class CacheService {
  constructor() {
    this.client = redisClient;
    this.defaultTTL = 300; // 5 minutes
  }

  async get(key) {
    try {
      if (!this.client) return null;
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async set(key, value, ttl = this.defaultTTL) {
    try {
      if (!this.client) return false;
      await this.client.setEx(key, ttl, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  async del(key) {
    try {
      if (!this.client) return false;
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  async clearPattern(pattern) {
    try {
      if (!this.client) return false;
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
      return true;
    } catch (error) {
      console.error('Cache clear pattern error:', error);
      return false;
    }
  }
}

const cacheService = new CacheService();

// OCR Service for document verification
class OCRService {
  async processDocument(imageBuffer, documentType) {
    try {
      // Simulate OCR processing with realistic results
      await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));

      const mockResults = {
        'business_license': {
          companyName: 'ABC Logistics Private Limited',
          registrationNumber: 'U74999DL2020PTC365432',
          address: 'Plot No. 123, Sector 18, Gurgaon, Haryana - 122015',
          issueDate: '2020-03-15',
          expiryDate: '2025-03-14'
        },
        'property_deed': {
          ownerName: 'ABC Logistics Private Limited',
          propertyAddress: 'Plot No. 123, Sector 18, Gurgaon, Haryana - 122015',
          surveyNumber: 'SY-123/2A',
          area: '50000 sq ft',
          registrationDate: '2020-01-20'
        },
        'insurance': {
          insuranceCompany: 'ICICI Lombard General Insurance',
          policyNumber: 'ILG/COM/123456789',
          insuredName: 'ABC Logistics Private Limited',
          coverageAmount: '₹10,00,00,000',
          validFrom: '2024-01-01',
          validTill: '2024-12-31'
        }
      };

      const confidence = 0.85 + Math.random() * 0.1; // 85-95% confidence
      const extractedData = mockResults[documentType] || {};

      return {
        success: true,
        extractedText: `Extracted text from ${documentType} document`,
        confidence: Math.round(confidence * 100) / 100,
        documentType,
        verified: confidence > 0.8,
        extractedData
      };
    } catch (error) {
      console.error('OCR processing error:', error);
      return {
        success: false,
        error: error.message,
        confidence: 0,
        verified: false
      };
    }
  }
}

const ocrService = new OCRService();

// ROUTES SECTION

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'SmartSpace Backend API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// ========== AUTHENTICATION ROUTES ==========

// User registration
app.post('/api/auth/register', authLimiter, validateRequest(registerSchema), async (req, res) => {
  try {
    const { email, password, name, phone, role, companyName, businessType } = req.body;

    if (supabase) {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
      }

      // Create user in Supabase Auth
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, phone, role }
      });

      if (authError) {
        return res.status(400).json({ error: authError.message });
      }

      // Create user profile
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .insert([{
          id: authUser.user.id,
          email,
          name,
          phone,
          role,
          company_name: companyName,
          business_type: businessType,
          verified: false
        }])
        .select()
        .single();

      if (profileError) {
        console.error('Profile creation error:', profileError);
        return res.status(400).json({ error: 'Failed to create user profile' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          id: authUser.user.id,
          email,
          role,
          name
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: userProfile.id,
          email: userProfile.email,
          name: userProfile.name,
          role: userProfile.role,
          verified: userProfile.verified
        },
        token
      });
    } else {
      // Fallback without Supabase
      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = uuidv4();

      const token = jwt.sign(
        { id: userId, email, role, name },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );

      res.status(201).json({
        message: 'User registered successfully (demo mode)',
        user: { id: userId, email, name, role, verified: false },
        token
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// User login
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (supabase) {
      // Authenticate with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      // Get user profile
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (profileError || !userProfile) {
        return res.status(404).json({ error: 'User profile not found' });
      }

      // Generate custom JWT
      const token = jwt.sign(
        {
          id: authData.user.id,
          email: authData.user.email,
          role: userProfile.role,
          name: userProfile.name
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );

      res.json({
        message: 'Login successful',
        user: {
          id: userProfile.id,
          email: userProfile.email,
          name: userProfile.name,
          role: userProfile.role,
          verified: userProfile.verified,
          phone: userProfile.phone
        },
        token
      });
    } else {
      // Demo mode authentication
      const demoUsers = [
        { id: '00000000-0000-0000-0000-000000000001', email: 'admin@smartspace.in', password: 'admin123', role: 'admin', name: 'Admin User' },
        { id: '00000000-0000-0000-0000-000000000002', email: 'owner@example.com', password: 'owner123', role: 'owner', name: 'Warehouse Owner' },
        { id: '00000000-0000-0000-0000-000000000003', email: 'seeker@example.com', password: 'seeker123', role: 'seeker', name: 'Storage Seeker' }
      ];

      const user = demoUsers.find(u => u.email === email && u.password === password);
      
      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );

      res.json({
        message: 'Login successful (demo mode)',
        user: { id: user.id, email: user.email, name: user.name, role: user.role, verified: true },
        token
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get user profile
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    if (supabase) {
      const { data: userProfile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', req.user.id)
        .single();

      if (error) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ user: userProfile });
    } else {
      res.json({ user: req.user });
    }
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ========== WAREHOUSE ROUTES ==========

// Get all warehouses (public with caching)
app.get('/api/warehouses', async (req, res) => {
  try {
    const { city, state, min_price, max_price, min_area, max_area, page = 1, limit = 20 } = req.query;
    const cacheKey = `warehouses:${JSON.stringify(req.query)}`;
    
    // Check cache
    let warehouses = await cacheService.get(cacheKey);
    
    if (!warehouses) {
      if (supabase) {
        let query = supabase
          .from('warehouses')
          .select(`
            *,
            users!owner_id (
              name,
              phone,
              email
            )
          `)
          .eq('status', 'approved');

        // Apply filters
        if (city) query = query.ilike('city', `%${city}%`);
        if (state) query = query.ilike('state', `%${state}%`);
        if (min_price) query = query.gte('price_per_sqft', parseFloat(min_price));
        if (max_price) query = query.lte('price_per_sqft', parseFloat(max_price));
        if (min_area) query = query.gte('total_area', parseInt(min_area));
        if (max_area) query = query.lte('total_area', parseInt(max_area));

        // Pagination
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        query = query.range(from, to);

        const { data, error, count } = await query;

        if (error) {
          console.error('Warehouse fetch error:', error);
          return res.status(500).json({ error: 'Failed to fetch warehouses' });
        }

        warehouses = {
          data: data || [],
          totalCount: count || 0,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil((count || 0) / limit)
        };

        // Cache results
        await cacheService.set(cacheKey, warehouses, 600); // 10 minutes
      } else {
        // Mock data for demo
        const mockWarehouses = [
          {
            id: '10000000-0000-0000-0000-000000000001',
            name: 'Metro Logistics Center - Mumbai',
            city: 'Mumbai',
            state: 'Maharashtra',
            price_per_sqft: 35.00,
            total_area: 75000,
            available_blocks: 5625,
            rating: 4.6
          }
        ];
        
        warehouses = {
          data: mockWarehouses,
          totalCount: mockWarehouses.length,
          page: 1,
          limit: 20,
          totalPages: 1
        };
      }
    }

    res.json(warehouses);
  } catch (error) {
    console.error('Warehouses API error:', error);
    res.status(500).json({ error: 'Failed to fetch warehouses' });
  }
});

// Get warehouse by ID
app.get('/api/warehouses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `warehouse:${id}`;
    
    let warehouse = await cacheService.get(cacheKey);
    
    if (!warehouse) {
      if (supabase) {
        const { data, error } = await supabase
          .from('warehouses')
          .select(`
            *,
            users!owner_id (
              name,
              phone,
              email,
              company_name
            ),
            warehouse_reviews (
              id,
              rating,
              review_text,
              created_at,
              users!user_id (
                name
              )
            )
          `)
          .eq('id', id)
          .eq('status', 'approved')
          .single();

        if (error) {
          return res.status(404).json({ error: 'Warehouse not found' });
        }

        warehouse = data;
        await cacheService.set(cacheKey, warehouse, 300); // 5 minutes
      } else {
        return res.status(404).json({ error: 'Warehouse not found (demo mode)' });
      }
    }

    res.json({ warehouse });
  } catch (error) {
    console.error('Warehouse fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch warehouse' });
  }
});

// Get warehouse blocks for booking
app.get('/api/warehouses/:id/blocks', async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `warehouse_blocks:${id}`;
    
    let blocks = await cacheService.get(cacheKey);
    
    if (!blocks) {
      if (supabase) {
        const { data, error } = await supabase
          .from('warehouse_blocks')
          .select('*')
          .eq('warehouse_id', id)
          .order('block_number', { ascending: true });

        if (error) {
          return res.status(500).json({ error: 'Failed to fetch warehouse blocks' });
        }

        blocks = data || [];
        await cacheService.set(cacheKey, blocks, 60); // 1 minute cache for real-time availability
      } else {
        blocks = [];
      }
    }

    res.json({ blocks });
  } catch (error) {
    console.error('Warehouse blocks fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch warehouse blocks' });
  }
});

// Create warehouse (Owner only)
app.post('/api/warehouses', authenticateToken, authorizeRoles('owner'), async (req, res) => {
  try {
    const warehouseData = {
      ...req.body,
      owner_id: req.user.id,
      status: 'pending',
      total_blocks: Math.floor(req.body.total_area / 10), // 10 sq ft per block
      available_blocks: Math.floor(req.body.total_area / 10)
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('warehouses')
        .insert([warehouseData])
        .select()
        .single();

      if (error) {
        console.error('Warehouse creation error:', error);
        return res.status(400).json({ error: 'Failed to create warehouse' });
      }

      // Clear cache
      await cacheService.clearPattern('warehouses:*');

      res.status(201).json({
        message: 'Warehouse created successfully',
        warehouse: data
      });
    } else {
      res.status(201).json({
        message: 'Warehouse created successfully (demo mode)',
        warehouse: { id: uuidv4(), ...warehouseData }
      });
    }
  } catch (error) {
    console.error('Warehouse creation error:', error);
    res.status(500).json({ error: 'Failed to create warehouse' });
  }
});

// ========== BOOKING ROUTES ==========

// Create booking
app.post('/api/bookings', authenticateToken, bookingLimiter, authorizeRoles('seeker'), validateRequest(bookingSchema), async (req, res) => {
  try {
    const { warehouseId, blockIds, startDate, endDate, businessName, specialRequirements } = req.body;

    // Get warehouse details
    const { data: warehouse, error: warehouseError } = await supabase
      .from('warehouses')
      .select('*, users!owner_id(*)')
      .eq('id', warehouseId)
      .single();

    if (warehouseError || !warehouse) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    // Calculate booking details
    const totalBlocks = blockIds.length;
    const totalArea = totalBlocks * 10; // 10 sq ft per block
    const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
    const totalAmount = totalBlocks * 10 * days; // ₹10 per block per day

    // Create booking
    const bookingData = {
      warehouse_id: warehouseId,
      seeker_id: req.user.id,
      owner_id: warehouse.owner_id,
      block_ids: blockIds,
      total_blocks: totalBlocks,
      total_area: totalArea,
      total_amount: totalAmount,
      start_date: startDate,
      end_date: endDate,
      business_name: businessName,
      special_requirements: specialRequirements,
      status: 'pending'
    };

    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert([bookingData])
      .select()
      .single();

    if (bookingError) {
      console.error('Booking creation error:', bookingError);
      return res.status(400).json({ error: 'Failed to create booking' });
    }

    // Create blockchain transaction
    const blockchainTx = await blockchainService.createBookingTransaction({
      ...booking,
      totalAmount: booking.total_amount
    });

    // Update booking with blockchain transaction ID
    if (blockchainTx.status === 'confirmed') {
      await supabase
        .from('bookings')
        .update({ 
          blockchain_tx_id: blockchainTx.txHash,
          status: 'confirmed'
        })
        .eq('id', booking.id);

      booking.blockchain_tx_id = blockchainTx.txHash;
      booking.status = 'confirmed';

      // Update warehouse block status
      await supabase
        .from('warehouse_blocks')
        .update({ 
          status: 'booked', 
          booked_until: endDate 
        })
        .in('id', blockIds);

      // Update available blocks count
      await supabase
        .from('warehouses')
        .update({ 
          available_blocks: warehouse.available_blocks - totalBlocks 
        })
        .eq('id', warehouseId);

      // Send notifications
      const [seekerNotification, ownerNotification] = await Promise.all([
        notificationService.sendBookingConfirmation(booking, req.user, warehouse),
        notificationService.sendOwnerNotification(booking, warehouse.users, warehouse)
      ]);

      // Clear relevant caches
      await cacheService.clearPattern(`warehouse_blocks:${warehouseId}`);
      await cacheService.clearPattern('warehouses:*');

      res.status(201).json({
        message: 'Booking created and confirmed successfully',
        booking,
        blockchain: blockchainTx,
        notifications: {
          seeker: seekerNotification,
          owner: ownerNotification
        }
      });
    } else {
      // Blockchain transaction failed
      await supabase
        .from('bookings')
        .update({ status: 'failed' })
        .eq('id', booking.id);

      res.status(400).json({
        error: 'Booking created but blockchain confirmation failed',
        booking,
        blockchain: blockchainTx
      });
    }
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Get user bookings
app.get('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = supabase
      .from('bookings')
      .select(`
        *,
        warehouses (
          name,
          city,
          state,
          images
        )
      `);

    // Filter by user role
    if (req.user.role === 'seeker') {
      query = query.eq('seeker_id', req.user.id);
    } else if (req.user.role === 'owner') {
      query = query.eq('owner_id', req.user.id);
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (status) {
      query = query.eq('status', status);
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to).order('created_at', { ascending: false });

    const { data, error, count } = await query;

    if (error) {
      console.error('Bookings fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch bookings' });
    }

    res.json({
      bookings: data || [],
      totalCount: count || 0,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil((count || 0) / limit)
    });
  } catch (error) {
    console.error('Bookings API error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// ========== ADMIN ROUTES ==========

// Get all users (Admin only)
app.get('/api/admin/users', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { role, verified, page = 1, limit = 20 } = req.query;
    
    let query = supabase
      .from('users')
      .select('*');

    if (role) query = query.eq('role', role);
    if (verified !== undefined) query = query.eq('verified', verified === 'true');

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to).order('created_at', { ascending: false });

    const { data, error, count } = await query;

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch users' });
    }

    res.json({
      users: data || [],
      totalCount: count || 0,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil((count || 0) / limit)
    });
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get pending warehouses (Admin only)
app.get('/api/admin/warehouses/pending', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('warehouses')
      .select(`
        *,
        users!owner_id (
          name,
          email,
          phone,
          company_name
        )
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch pending warehouses' });
    }

    res.json({ warehouses: data || [] });
  } catch (error) {
    console.error('Admin pending warehouses fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch pending warehouses' });
  }
});

// Approve/reject warehouse (Admin only)
app.patch('/api/admin/warehouses/:id/status', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const { data, error } = await supabase
      .from('warehouses')
      .update({ 
        status,
        admin_notes: notes,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        users!owner_id (
          name,
          email,
          phone
        )
      `)
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update warehouse status' });
    }

    // Clear caches
    await cacheService.clearPattern('warehouses:*');
    await cacheService.clearPattern(`warehouse:${id}`);

    // Send notification to owner
    const emailSubject = status === 'approved' ? 'Warehouse Approved!' : 'Warehouse Application Update';
    const emailMessage = status === 'approved' 
      ? `Congratulations! Your warehouse "${data.name}" has been approved and is now live on SmartSpace.`
      : `Your warehouse "${data.name}" application needs attention. ${notes || 'Please contact support for more details.'}`;

    await notificationService.sendEmail(
      data.users.email,
      emailSubject,
      `<h2>${emailSubject}</h2><p>${emailMessage}</p><p>Thank you for using SmartSpace!</p>`
    );

    await notificationService.createNotification(
      data.owner_id,
      emailSubject,
      emailMessage,
      'verification'
    );

    res.json({
      message: `Warehouse ${status} successfully`,
      warehouse: data
    });
  } catch (error) {
    console.error('Warehouse status update error:', error);
    res.status(500).json({ error: 'Failed to update warehouse status' });
  }
});

// ========== DOCUMENT VERIFICATION ROUTES ==========

// Upload documents
app.post('/api/documents/upload', authenticateToken, ownerOrAdmin, upload.array('documents', 5), async (req, res) => {
  try {
    const { warehouseId, documentTypes } = req.body;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const documents = [];
    const documentTypesArray = JSON.parse(documentTypes || '[]');

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const documentType = documentTypesArray[i] || 'other';

      // Process document with OCR
      const ocrResult = await ocrService.processDocument(
        fs.readFileSync(file.path),
        documentType
      );

      const document = {
        type: documentType,
        filename: file.filename,
        originalName: file.originalname,
        url: `/uploads/${req.user.id}/${file.filename}`,
        size: file.size,
        mimeType: file.mimetype,
        ocrResult
      };

      documents.push(document);
    }

    // Save to MongoDB
    let warehouseDoc = await WarehouseDocument.findOne({ warehouseId });
    
    if (!warehouseDoc) {
      warehouseDoc = new WarehouseDocument({
        warehouseId,
        ownerId: req.user.id,
        documents: []
      });
    }

    warehouseDoc.documents.push(...documents);
    warehouseDoc.overallStatus = 'pending';
    
    await warehouseDoc.save();

    res.status(201).json({
      message: 'Documents uploaded and processed successfully',
      documents: documents.map(doc => ({
        ...doc,
        ocrResult: {
          confidence: doc.ocrResult.confidence,
          verified: doc.ocrResult.verified,
          extractedData: doc.ocrResult.extractedData
        }
      }))
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ error: 'Failed to upload documents' });
  }
});

// Get warehouse documents
app.get('/api/documents/warehouse/:warehouseId', authenticateToken, ownerOrAdmin, async (req, res) => {
  try {
    const { warehouseId } = req.params;
    
    const warehouseDoc = await WarehouseDocument.findOne({ warehouseId });
    
    if (!warehouseDoc) {
      return res.status(404).json({ error: 'No documents found for this warehouse' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && warehouseDoc.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json({ documents: warehouseDoc });
  } catch (error) {
    console.error('Documents fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// Verify document (Admin only)
app.patch('/api/documents/:documentId/verify', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { documentId } = req.params;
    const { status, notes } = req.body;

    const warehouseDoc = await WarehouseDocument.findOne({ 
      'documents._id': documentId 
    });

    if (!warehouseDoc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const document = warehouseDoc.documents.id(documentId);
    document.verificationStatus = status;
    document.adminNotes = notes;
    document.verifiedBy = req.user.id;
    document.verificationDate = new Date();

    // Update overall status
    const allDocuments = warehouseDoc.documents;
    const verifiedCount = allDocuments.filter(doc => doc.verificationStatus === 'verified').length;
    const rejectedCount = allDocuments.filter(doc => doc.verificationStatus === 'rejected').length;

    if (rejectedCount > 0) {
      warehouseDoc.overallStatus = 'rejected';
    } else if (verifiedCount === allDocuments.length) {
      warehouseDoc.overallStatus = 'complete';
    } else {
      warehouseDoc.overallStatus = 'partial';
    }

    await warehouseDoc.save();

    res.json({
      message: 'Document verification updated successfully',
      document: {
        id: document._id,
        verificationStatus: document.verificationStatus,
        adminNotes: document.adminNotes
      },
      overallStatus: warehouseDoc.overallStatus
    });
  } catch (error) {
    console.error('Document verification error:', error);
    res.status(500).json({ error: 'Failed to verify document' });
  }
});

// ========== BLOCKCHAIN ROUTES ==========

// Create blockchain transaction
app.post('/api/blockchain/create-transaction', authenticateToken, async (req, res) => {
  try {
    const bookingData = req.body;
    const transaction = await blockchainService.createBookingTransaction(bookingData);
    res.json(transaction);
  } catch (error) {
    console.error('Blockchain transaction error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Verify blockchain transaction
app.get('/api/blockchain/verify/:txHash', async (req, res) => {
  try {
    const { txHash } = req.params;
    const verification = await blockchainService.verifyTransaction(txHash);
    res.json(verification);
  } catch (error) {
    console.error('Transaction verification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get transaction history
app.get('/api/blockchain/history/:address', authenticateToken, async (req, res) => {
  try {
    const { address } = req.params;
    const history = await blockchainService.getTransactionHistory(address);
    res.json({ transactions: history });
  } catch (error) {
    console.error('Transaction history error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ========== NOTIFICATION ROUTES ==========

// Get user notifications
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, unread_only } = req.query;
    
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', req.user.id);

    if (unread_only === 'true') {
      query = query.eq('read', false);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to).order('created_at', { ascending: false });

    const { data, error, count } = await query;

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch notifications' });
    }

    res.json({
      notifications: data || [],
      totalCount: count || 0,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil((count || 0) / limit)
    });
  } catch (error) {
    console.error('Notifications fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
app.patch('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update notification' });
    }

    res.json({ message: 'Notification marked as read', notification: data });
  } catch (error) {
    console.error('Notification update error:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Send booking confirmation (Internal use)
app.post('/api/notifications/booking-confirmation', async (req, res) => {
  try {
    const { booking, user, warehouse } = req.body;
    const result = await notificationService.sendBookingConfirmation(booking, user, warehouse);
    res.json(result);
  } catch (error) {
    console.error('Notification sending error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ========== ML SERVICE PROXY ROUTES ==========

// Get AI recommendations
app.post('/api/ml/recommend', authenticateToken, async (req, res) => {
  try {
    const response = await axios.post(`${process.env.ML_SERVICE_URL || 'http://127.0.0.1:5000'}/ml/recommend`, {
      ...req.body,
      user_id: req.user.id
    });
    res.json(response.data);
  } catch (error) {
    console.error('ML recommendation error:', error);
    
    // Fallback recommendations if ML service is down
    const fallbackRecommendations = {
      recommendations: [
        {
          warehouse_id: '10000000-0000-0000-0000-000000000001',
          similarity_score: 0.85,
          recommendation_type: 'fallback',
          reasons: ['Popular choice', 'Good ratings', 'Available now']
        }
      ],
      total_count: 1,
      user_id: req.user.id
    };
    
    res.json(fallbackRecommendations);
  }
});

// AI-powered search
app.post('/api/ml/search', async (req, res) => {
  try {
    const response = await axios.post(`${process.env.ML_SERVICE_URL || 'http://127.0.0.1:5000'}/ml/search`, req.body);
    res.json(response.data);
  } catch (error) {
    console.error('ML search error:', error);
    
    // Fallback search results
    const fallbackSearch = {
      keywords: ['warehouse', 'storage'],
      extracted_location: null,
      extracted_features: [],
      suggestions: [
        'Warehouse near you',
        'Cold storage facility',
        'Large warehouse space',
        'Secure storage options'
      ],
      enhanced_query: req.body.query || 'warehouse storage'
    };
    
    res.json(fallbackSearch);
  }
});

// Find similar warehouses
app.post('/api/ml/similar', async (req, res) => {
  try {
    const response = await axios.post(`${process.env.ML_SERVICE_URL || 'http://127.0.0.1:5000'}/ml/similar`, req.body);
    res.json(response.data);
  } catch (error) {
    console.error('ML similar error:', error);
    res.json({ similar_warehouses: [], target_warehouse_id: req.body.warehouse_id });
  }
});

// Get trending warehouses
app.get('/api/ml/trending', async (req, res) => {
  try {
    const response = await axios.get(`${process.env.ML_SERVICE_URL || 'http://127.0.0.1:5000'}/ml/trending`);
    res.json(response.data);
  } catch (error) {
    console.error('ML trending error:', error);
    res.json({ 
      trending_warehouses: [],
      generated_at: new Date().toISOString()
    });
  }
});

// ========== OCR DOCUMENT VERIFICATION ROUTE ==========

// OCR document verification
app.post('/api/ocr/verify-document', authenticateToken, ownerOrAdmin, async (req, res) => {
  try {
    const { imageUrl, documentType } = req.body;
    
    if (!imageUrl || !documentType) {
      return res.status(400).json({ error: 'Image URL and document type are required' });
    }

    // In production, this would download the image and process it
    // For now, we'll simulate the OCR process
    const ocrResult = await ocrService.processDocument(null, documentType);

    res.json(ocrResult);
  } catch (error) {
    console.error('OCR verification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ========== ANALYTICS ROUTES (Admin only) ==========

// Get system analytics
app.get('/api/admin/analytics', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Get analytics from MongoDB
    const query = {};
    if (startDate) query.date = { $gte: new Date(startDate) };
    if (endDate) query.date = { ...query.date, $lte: new Date(endDate) };

    const analytics = await SystemAnalytics.find(query)
      .sort({ date: -1 })
      .limit(30);

    // If no analytics data, generate mock data
    if (analytics.length === 0) {
      const mockAnalytics = {
        totalUsers: 1247,
        activeUsers: 342,
        totalBookings: 89,
        confirmedBookings: 76,
        totalRevenue: 2856750,
        conversionRate: 12.3,
        topWarehouses: [
          { warehouseId: '10000000-0000-0000-0000-000000000001', views: 1245, bookings: 34 },
          { warehouseId: '10000000-0000-0000-0000-000000000003', views: 987, bookings: 28 }
        ]
      };
      return res.json({ analytics: mockAnalytics, period: 'last_30_days' });
    }

    res.json({ analytics, period: 'custom' });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// ========== ERROR HANDLING ==========

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Global error handler
app.use(errorHandler);

// ========== SERVER STARTUP ==========

// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\n🛑 Received ${signal}. Graceful shutdown started...`);
  
  // Close server
  server.close(() => {
    console.log('✅ HTTP server closed');
    
    // Close database connections
    if (redisClient) {
      redisClient.quit();
      console.log('✅ Redis connection closed');
    }
    
    if (mongoClient) {
      mongoClient.close();
      console.log('✅ MongoDB connection closed');
    }
    
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
  });
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const server = app.listen(PORT, () => {
  console.log('🚀 SmartSpace Backend API Server Started');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  console.log(`⛓️  Blockchain service: ${process.env.GANACHE_URL || 'http://127.0.0.1:8545'}`);
  console.log(`🤖 ML service: ${process.env.ML_SERVICE_URL || 'http://127.0.0.1:5000'}`);
  console.log(`💾 Supabase: ${process.env.SUPABASE_URL ? 'Connected' : 'Not configured'}`);
  console.log(`📮 Redis: ${process.env.REDIS_URL ? 'Connected' : 'Not configured'}`);
  console.log(`🗃️  MongoDB: ${process.env.MONGODB_URI ? 'Connected' : 'Not configured'}`);
  console.log(`📧 Email: ${process.env.EMAIL_USER ? 'Configured' : 'Not configured'}`);
  console.log(`📱 WhatsApp: ${process.env.WHATSAPP_API_KEY ? 'Configured' : 'Not configured'}`);
  console.log('='.repeat(60));
});