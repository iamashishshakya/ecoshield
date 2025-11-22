// Path: Client/src/pages/ComparePage.tsx

import { useState } from 'react';
import apiClient from '@/lib/apiClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, MapPin, Sun, Thermometer, Wind, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface EcoShieldData {
  temperature: number;
  description: string;
  uvIndex: number;
  aqi: number;
  ecoShieldGrade: string;
  locationName: string;
}

interface ComparisonResponse {
  city1: EcoShieldData;
  city2: EcoShieldData;
}

const ComparisonCard = ({ data }: { data: EcoShieldData }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-ecoshield-sky-blue" />
        {data.locationName}
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex items-center justify-between text-lg">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Zap className="h-5 w-5" />
          <span>Grade</span>
        </div>
        <span className="font-bold text-2xl text-ecoshield-sky-blue">{data.ecoShieldGrade}</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Thermometer className="h-5 w-5" />
          <span>Temperature</span>
        </div>
        <span className="font-semibold">{Math.round(data.temperature)}°C</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Sun className="h-5 w-5" />
          <span>UV Index</span>
        </div>
        <span className="font-semibold">{data.uvIndex.toFixed(1)}</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Wind className="h-5 w-5" />
          <span>AQI</span>
        </div>
        <span className="font-semibold">{data.aqi} / 5</span>
      </div>
    </CardContent>
  </Card>
);

export default function ComparePage() {
  const [city1, setCity1] = useState('');
  const [city2, setCity2] = useState('');
  const [comparisonData, setComparisonData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = async () => {
    if (!city1 || !city2) {
      toast.warning('Please enter both city names.');
      return;
    }
    setLoading(true);
    setError(null);
    setComparisonData(null);
    try {
      const response = await apiClient.get<ComparisonResponse>('/environment/compare', {
        params: { city1, city2 },
      });
      setComparisonData(response.data);
    } catch (err) {
      console.error('Failed to fetch comparison data:', err);
      setError('Could not fetch data for one or both cities. Please check the spelling and try again.');
      toast.error('Failed to fetch comparison data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold">City Comparison</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto mt-4">
          Compare the real-time environmental conditions of two cities.
        </p>
      </div>

      <Card className="max-w-3xl mx-auto mb-8">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-2">
              <label htmlFor="city1" className="font-medium">City 1</label>
              <Input
                id="city1"
                placeholder="e.g., Lucknow"
                value={city1}
                onChange={(e) => setCity1(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="city2" className="font-medium">City 2</label>
              <Input
                id="city2"
                placeholder="e.g., Delhi"
                value={city2}
                onChange={(e) => setCity2(e.target.value)}
              />
            </div>
          </div>
          <Button onClick={handleCompare} disabled={loading} className="w-full mt-6">
            {loading ? 'Comparing...' : 'Compare Cities'}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="max-w-3xl mx-auto">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {comparisonData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          <ComparisonCard data={comparisonData.city1} />
          <ComparisonCard data={comparisonData.city2} />
        </div>
      )}
    </div>
  );
}