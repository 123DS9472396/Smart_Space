const mongoose = require('mongoose');

// Warehouse document schema for MongoDB
const warehouseDocumentSchema = new mongoose.Schema({
  warehouseId: {
    type: String,
    required: true,
    index: true
  },
  ownerId: {
    type: String,
    required: true,
    index: true
  },
  documents: [{
    type: {
      type: String,
      enum: ['business_license', 'property_deed', 'insurance', 'fire_safety', 'tax_certificate', 'other'],
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending'
    },
    ocrResult: {
      extractedText: String,
      confidence: Number,
      extractedData: {
        companyName: String,
        registrationNumber: String,
        address: String,
        issueDate: Date,
        expiryDate: Date
      }
    },
    adminNotes: String,
    verifiedBy: String,
    verificationDate: Date
  }],
  overallStatus: {
    type: String,
    enum: ['pending', 'partial', 'complete', 'rejected'],
    default: 'pending'
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

warehouseDocumentSchema.pre('save', function() {
  this.lastUpdated = new Date();
});

const WarehouseDocument = mongoose.model('WarehouseDocument', warehouseDocumentSchema);

// User activity schema for analytics
const userActivitySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  sessionId: {
    type: String,
    required: true
  },
  activities: [{
    action: {
      type: String,
      enum: ['login', 'logout', 'search', 'view_warehouse', 'bookmark', 'book', 'cancel', 'review'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    metadata: {
      warehouseId: String,
      searchQuery: String,
      bookingId: String,
      ipAddress: String,
      userAgent: String,
      location: {
        city: String,
        state: String,
        country: String
      }
    }
  }],
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  isActive: {
    type: Boolean,
    default: true
  }
});

const UserActivity = mongoose.model('UserActivity', userActivitySchema);

// Chat support schema
const chatSupportSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  supportAgentId: String,
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['booking', 'payment', 'technical', 'general'],
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  messages: [{
    sender: {
      type: String,
      enum: ['user', 'agent', 'system'],
      required: true
    },
    senderId: String,
    message: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    attachments: [{
      filename: String,
      url: String,
      type: String
    }]
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: Date,
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  feedback: String
});

const ChatSupport = mongoose.model('ChatSupport', chatSupportSchema);

// System analytics schema
const systemAnalyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    index: true
  },
  metrics: {
    totalUsers: {
      type: Number,
      default: 0
    },
    activeUsers: {
      type: Number,
      default: 0
    },
    newRegistrations: {
      type: Number,
      default: 0
    },
    totalBookings: {
      type: Number,
      default: 0
    },
    confirmedBookings: {
      type: Number,
      default: 0
    },
    cancelledBookings: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    searchQueries: {
      type: Number,
      default: 0
    },
    warehouseViews: {
      type: Number,
      default: 0
    },
    avgBookingValue: {
      type: Number,
      default: 0
    },
    conversionRate: {
      type: Number,
      default: 0
    }
  },
  popularSearches: [{
    query: String,
    count: Number
  }],
  topWarehouses: [{
    warehouseId: String,
    views: Number,
    bookings: Number
  }],
  geographicData: [{
    city: String,
    state: String,
    users: Number,
    bookings: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const SystemAnalytics = mongoose.model('SystemAnalytics', systemAnalyticsSchema);

module.exports = {
  WarehouseDocument,
  UserActivity,
  ChatSupport,
  SystemAnalytics
};
