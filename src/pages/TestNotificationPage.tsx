// Path: Client/src/pages/TestNotificationPage.tsx

import { useState } from 'react';
import apiClient from '@/lib/apiClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Send, CheckCircle, AlertTriangle } from 'lucide-react';

export default function TestNotificationPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [responseMessage, setResponseMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSendTest = async () => {
    if (!phoneNumber || !city) {
      toast.warning('Please enter both a phone number and a city.');
      return;
    }

    setLoading(true);
    setResponseMessage(null);

    try {
      // --- THIS IS THE FIX ---
      // Send the data as a JSON object in the request body
      const response = await apiClient.post('/notifications/send-test', {
        phoneNumber: phoneNumber,
        city: city,
      });
      // --- END OF FIX ---

      setResponseMessage({ type: 'success', message: response.data });
      toast.success('Request sent successfully!');
    } catch (err: any) {
      const errorMessage = err.response?.data || 'An unknown error occurred.';
      setResponseMessage({ type: 'error', message: errorMessage });
      toast.error('Failed to send message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-12 flex justify-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send />
            Send Test WhatsApp Alert
          </CardTitle>
          <CardDescription>
            Use this form to send a one-time alert to any number connected to your Twilio Sandbox.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Recipient's Phone Number</Label>
            <Input
              id="phoneNumber"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+919876543210"
            />
            <p className="text-xs text-muted-foreground">
              Must include country code (e.g., +91). The user must have joined your sandbox.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City Name</Label>
            <Input
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Mumbai"
            />
          </div>
          <Button onClick={handleSendTest} disabled={loading} className="w-full">
            {loading ? 'Sending...' : 'Send Test Message'}
          </Button>

          {responseMessage && (
            <Alert variant={responseMessage.type === 'error' ? 'destructive' : 'default'} className="mt-4">
              {responseMessage.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              <AlertTitle>{responseMessage.type === 'success' ? 'Success' : 'Error'}</AlertTitle>
              <AlertDescription>
                {responseMessage.message}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}