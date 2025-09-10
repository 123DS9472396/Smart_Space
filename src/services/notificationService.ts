import axios from 'axios';

// Notification service for email and WhatsApp
class NotificationService {
  private backendURL: string;

  constructor() {
    this.backendURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
  }

  // Send booking confirmation notifications
  async sendBookingConfirmation(booking: any, user: any) {
    try {
      const response = await axios.post(`${this.backendURL}/api/notifications/booking-confirmation`, {
        booking,
        user
      });

      console.log('Booking confirmation sent:', response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to send booking confirmation:', error);
      return { success: false, error: error.message };
    }
  }

  // Send email notification
  async sendEmail(to: string, subject: string, html: string) {
    try {
      const response = await axios.post(`${this.backendURL}/api/notifications/email`, {
        to,
        subject,
        html
      });

      return response.data;
    } catch (error) {
      console.error('Failed to send email:', error);
      return { success: false, error: error.message };
    }
  }

  // Send WhatsApp notification
  async sendWhatsApp(to: string, message: string) {
    try {
      const response = await axios.post(`${this.backendURL}/api/notifications/whatsapp`, {
        to,
        message
      });

      return response.data;
    } catch (error) {
      console.error('Failed to send WhatsApp message:', error);
      return { success: false, error: error.message };
    }
  }

  // Send warehouse approval notification
  async sendWarehouseApprovalNotification(warehouse: any, owner: any, approved: boolean) {
    const subject = approved ? 'Warehouse Approved - SmartSpace' : 'Warehouse Rejected - SmartSpace';
    const status = approved ? 'approved' : 'rejected';
    
    const html = `
      <h2>Warehouse ${approved ? 'Approved' : 'Rejected'} - SmartSpace</h2>
      <p>Dear ${owner.name},</p>
      <p>Your warehouse listing has been ${status}.</p>
      <div style="background: #f5f5f5; padding: 20px; margin: 20px 0;">
        <h3>Warehouse Details:</h3>
        <p><strong>Name:</strong> ${warehouse.name}</p>
        <p><strong>Location:</strong> ${warehouse.city}, ${warehouse.state}</p>
        <p><strong>Status:</strong> ${status.toUpperCase()}</p>
      </div>
      ${approved ? 
        '<p>Your warehouse is now live on SmartSpace and available for bookings!</p>' :
        '<p>Please review the requirements and resubmit your warehouse listing.</p>'
      }
      <p>Thank you for choosing SmartSpace!</p>
    `;

    return this.sendEmail(owner.email, subject, html);
  }
}

export const notificationService = new NotificationService();