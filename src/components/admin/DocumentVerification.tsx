import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Download,
  AlertTriangle,
  Shield,
  Scan,
  Camera,
  Upload,
  Zap,
  Clock,
  User,
  Building
} from 'lucide-react';

interface DocumentVerificationProps {
  warehouse: any;
  onVerificationComplete: (result: 'approved' | 'rejected', notes: string) => void;
}

const DocumentVerification: React.FC<DocumentVerificationProps> = ({
  warehouse,
  onVerificationComplete
}) => {
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'processing' | 'completed'>('pending');
  const [ocrResults, setOcrResults] = useState<any[]>([]);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);

  // Mock documents that would be uploaded by warehouse owners
  const requiredDocuments = [
    {
      id: 'gst',
      name: 'GST Registration Certificate',
      status: 'uploaded',
      confidence: 0.95,
      extractedData: {
        gstNumber: 'GST123456789',
        businessName: 'Prime Storage Solutions Pvt Ltd',
        address: 'Sector 18, Industrial Area, Gurgaon',
        registrationDate: '2020-01-15'
      },
      issues: []
    },
    {
      id: 'property',
      name: 'Property Ownership Documents',
      status: 'uploaded',
      confidence: 0.88,
      extractedData: {
        propertyId: 'PROP789123',
        ownerName: 'Rajesh Kumar',
        area: '50000 sq ft',
        location: 'Gurgaon, Haryana'
      },
      issues: ['Address mismatch with GST certificate']
    },
    {
      id: 'fire',
      name: 'Fire Safety Certificate',
      status: 'uploaded',
      confidence: 0.92,
      extractedData: {
        certificateNumber: 'FIRE456789',
        validUntil: '2025-12-31',
        issuedBy: 'Haryana Fire Department',
        facilityType: 'Warehouse'
      },
      issues: []
    },
    {
      id: 'pollution',
      name: 'Pollution Control Certificate',
      status: 'missing',
      confidence: 0,
      extractedData: {},
      issues: ['Document not uploaded']
    }
  ];

  const handleOCRScan = async (documentId: string) => {
    setVerificationStatus('processing');
    
    // Simulate OCR processing
    setTimeout(() => {
      const document = requiredDocuments.find(doc => doc.id === documentId);
      if (document) {
        setOcrResults(prev => [...prev, {
          documentId,
          extractedText: `Extracted text from ${document.name}`,
          confidence: document.confidence,
          data: document.extractedData
        }]);
      }
      setVerificationStatus('completed');
    }, 3000);
  };

  const handleApprove = () => {
    onVerificationComplete('approved', verificationNotes);
  };

  const handleReject = () => {
    onVerificationComplete('rejected', verificationNotes);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'uploaded': return 'bg-green-100 text-green-800 border-green-200';
      case 'missing': return 'bg-red-100 text-red-800 border-red-200';
      case 'processing': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600';
    if (confidence >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  const overallScore = requiredDocuments.reduce((sum, doc) => sum + doc.confidence, 0) / requiredDocuments.length;
  const uploadedDocs = requiredDocuments.filter(doc => doc.status === 'uploaded').length;
  const totalIssues = requiredDocuments.reduce((sum, doc) => sum + doc.issues.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-xl">Document Verification</CardTitle>
                <CardDescription className="text-blue-100">
                  AI-powered document analysis and verification for {warehouse.name}
                </CardDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{Math.round(overallScore * 100)}%</div>
              <div className="text-sm text-blue-100">Confidence Score</div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Verification Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 text-center">
            <FileText className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{uploadedDocs}/{requiredDocuments.length}</div>
            <div className="text-sm text-gray-600">Documents Uploaded</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 text-center">
            <Scan className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{Math.round(overallScore * 100)}%</div>
            <div className="text-sm text-gray-600">OCR Confidence</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{totalIssues}</div>
            <div className="text-sm text-gray-600">Issues Found</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">2.5min</div>
            <div className="text-sm text-gray-600">Processing Time</div>
          </CardContent>
        </Card>
      </div>

      {/* Document List */}
      <Card className="border-0 shadow-xl">
        <CardHeader>
          <CardTitle>Required Documents</CardTitle>
          <CardDescription>AI-powered document verification and data extraction</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requiredDocuments.map((document) => (
              <div 
                key={document.id} 
                className={`border rounded-lg p-4 transition-all duration-200 ${
                  selectedDocument === document.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <FileText className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{document.name}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge className={`${getStatusColor(document.status)} border text-xs`}>
                          {document.status}
                        </Badge>
                        {document.confidence > 0 && (
                          <span className={`text-sm font-medium ${getConfidenceColor(document.confidence)}`}>
                            {Math.round(document.confidence * 100)}% confidence
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    {document.status === 'uploaded' && (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setSelectedDocument(
                            selectedDocument === document.id ? null : document.id
                          )}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          {selectedDocument === document.id ? 'Hide' : 'View'}
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleOCRScan(document.id)}
                          disabled={verificationStatus === 'processing'}
                        >
                          <Scan className="h-4 w-4 mr-1" />
                          {verificationStatus === 'processing' ? 'Scanning...' : 'OCR Scan'}
                        </Button>
                      </>
                    )}
                    {document.status === 'missing' && (
                      <Button size="sm" variant="outline" disabled>
                        <Upload className="h-4 w-4 mr-1" />
                        Missing
                      </Button>
                    )}
                  </div>
                </div>

                {/* Issues */}
                {document.issues.length > 0 && (
                  <div className="mb-3">
                    <h4 className="text-sm font-medium text-red-600 mb-1">Issues Found:</h4>
                    <ul className="text-sm text-red-600 space-y-1">
                      {document.issues.map((issue, index) => (
                        <li key={index} className="flex items-center space-x-2">
                          <AlertTriangle className="h-3 w-3" />
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Extracted Data */}
                {selectedDocument === document.id && document.status === 'uploaded' && (
                  <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                      <Zap className="h-4 w-4 mr-2 text-blue-600" />
                      AI Extracted Data
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      {Object.entries(document.extractedData).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {value as string}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Verification Notes */}
      <Card className="border-0 shadow-xl">
        <CardHeader>
          <CardTitle>Verification Notes</CardTitle>
          <CardDescription>Add notes about the verification process</CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            className="w-full h-24 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Add verification notes, concerns, or additional requirements..."
            value={verificationNotes}
            onChange={(e) => setVerificationNotes(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        <Button 
          variant="outline" 
          onClick={handleReject}
          className="px-8 py-3 border-red-300 text-red-600 hover:bg-red-50"
        >
          <XCircle className="h-5 w-5 mr-2" />
          Reject Application
        </Button>
        <Button 
          onClick={handleApprove}
          className="px-8 py-3 bg-green-600 hover:bg-green-700"
          disabled={uploadedDocs < requiredDocuments.length || totalIssues > 0}
        >
          <CheckCircle className="h-5 w-5 mr-2" />
          Approve Warehouse
        </Button>
      </div>

      {/* AI Processing Status */}
      {verificationStatus === 'processing' && (
        <Card className="border-0 shadow-xl bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              AI Document Analysis in Progress
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Our AI is extracting and verifying document data using advanced OCR and validation algorithms...
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DocumentVerification;