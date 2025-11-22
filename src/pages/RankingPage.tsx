// Path: Client/src/pages/RankingPage.tsx

import { useState, useEffect } from 'react';
import apiClient from '@/lib/apiClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Globe, MapPin } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

interface EcoShieldData {
  locationName: string;
  ecoShieldGrade: string;
  temperature: number;
  uvIndex: number;
  aqi: number;
}

const RankingTable = ({ data }: { data: EcoShieldData[] }) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[50px]">Rank</TableHead>
          <TableHead>City</TableHead>
          <TableHead className="text-center">Grade</TableHead>
          <TableHead className="text-right">UV Index</TableHead>
          <TableHead className="text-right">AQI</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((city, index) => (
          <TableRow key={city.locationName}>
            <TableCell className="font-bold">{index + 1}</TableCell>
            <TableCell>{city.locationName}</TableCell>
            <TableCell className="text-center font-semibold">{city.ecoShieldGrade}</TableCell>
            <TableCell className="text-right">{city.uvIndex.toFixed(1)}</TableCell>
            <TableCell className="text-right">{city.aqi}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default function RankingPage() {
  const [worldRankings, setWorldRankings] = useState<EcoShieldData[]>([]);
  const [indiaRankings, setIndiaRankings] = useState<EcoShieldData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRankings = async () => {
      setLoading(true);
      setError(null);
      try {
        const [worldResponse, indiaResponse] = await Promise.all([
          apiClient.get<EcoShieldData[]>('/rankings/world'),
          apiClient.get<EcoShieldData[]>('/rankings/india'),
        ]);
        setWorldRankings(worldResponse.data);
        setIndiaRankings(indiaResponse.data);
      } catch (err) {
        console.error('Failed to fetch ranking data:', err);
        setError('Could not fetch ranking data. The external API might be temporarily unavailable. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchRankings();
  }, []);

  return (
    <div className="container py-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold">City Rankings</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto mt-4">
          Discover the top cities with the best environmental conditions based on live data.
        </p>
      </div>

      {loading && <div className="text-center">Loading rankings...</div>}

      {error && (
        <Alert variant="destructive" className="max-w-4xl mx-auto">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!loading && !error && (
        <Tabs defaultValue="world" className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="world">
              <Globe className="h-4 w-4 mr-2" />
              World's Top 10
            </TabsTrigger>
            <TabsTrigger value="india">
              <MapPin className="h-4 w-4 mr-2" />
              India's Top 10
            </TabsTrigger>
          </TabsList>
          <TabsContent value="world">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  Top 10 Cities in the World
                </CardTitle>
                <CardDescription>Ranked by EcoShield Grade and Air Quality Index (AQI).</CardDescription>
              </CardHeader>
              <CardContent>
                <RankingTable data={worldRankings} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="india">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  Top 10 Cities in India
                </CardTitle>
                <CardDescription>Ranked by EcoShield Grade and Air Quality Index (AQI).</CardDescription>
              </CardHeader>
              <CardContent>
                <RankingTable data={indiaRankings} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}