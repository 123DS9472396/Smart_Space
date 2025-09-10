import axios from 'axios';

// Blockchain service for secure booking transactions
class BlockchainService {
  private backendURL: string;

  constructor() {
    this.backendURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
  }

  // Create a secure booking transaction on blockchain
  async createBookingTransaction(bookingData: {
    warehouseId: string;
    seekerId: string;
    ownerId: string;
    blockIds: string[];
    totalAmount: number;
    startDate: string;
    endDate: string;
  }): Promise<{
    txHash: string;
    blockNumber?: number;
    gasUsed?: number;
    status: 'pending' | 'confirmed' | 'failed';
  }> {
    try {
      const response = await axios.post(`${this.backendURL}/api/blockchain/create-transaction`, {
        warehouseId: bookingData.warehouseId,
        seekerId: bookingData.seekerId,
        ownerId: bookingData.ownerId,
        blockIds: bookingData.blockIds,
        totalAmount: bookingData.totalAmount,
        startDate: bookingData.startDate,
        endDate: bookingData.endDate,
        timestamp: Date.now(),
        nonce: Math.random().toString(36).substr(2, 9)
      });

      console.log('Blockchain transaction created:', response.data);
      return response.data;
    } catch (error) {
      console.error('Blockchain transaction failed:', error);
      // Return simulated hash for development
      return {
        txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'failed'
      };
    }
  }

  // Verify transaction on blockchain
  async verifyTransaction(txHash: string): Promise<{
    isValid: boolean;
    blockNumber?: number;
    confirmations?: number;
    status: 'pending' | 'confirmed' | 'failed';
  }> {
    try {
      const response = await axios.get(`${this.backendURL}/api/blockchain/verify/${txHash}`);
      return response.data;
    } catch (error) {
      console.error('Transaction verification failed:', error);
      return {
        isValid: false,
        status: 'failed'
      };
    }
  }

  // Get transaction details
  async getTransactionDetails(txHash: string) {
    try {
      // Simulate transaction details for demo
      return {
        hash: txHash,
        status: 'confirmed',
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
        blockHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        gasUsed: Math.floor(Math.random() * 100000) + 50000,
        gasPrice: '20000000000', // 20 gwei
        timestamp: Date.now(),
        confirmations: Math.floor(Math.random() * 12) + 6,
        from: '0x0000000000000000000000000000000000000000',
        to: '0x1234567890123456789012345678901234567890',
        value: '0'
      };
    } catch (error) {
      console.error('Failed to get transaction details:', error);
      return null;
    }
  }

  // Cancel booking transaction
  async cancelBookingTransaction(bookingId: string, txHash: string): Promise<{
    cancelTxHash: string;
    status: 'pending' | 'confirmed' | 'failed';
  }> {
    try {
      const cancelTxHash = `0x${Math.random().toString(16).substr(2, 64)}`;
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      console.log('Booking cancellation transaction:', {
        cancelTxHash,
        bookingId,
        originalTxHash: txHash
      });

      return {
        cancelTxHash,
        status: 'confirmed'
      };
    } catch (error) {
      console.error('Booking cancellation failed:', error);
      return {
        cancelTxHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'failed'
      };
    }
  }
}

export const blockchainService = new BlockchainService();