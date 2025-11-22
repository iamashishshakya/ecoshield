// Path: Client/src/pages/MyShieldPage.tsx

import { useEffect, useState } from 'react';
import apiClient from '@/lib/apiClient';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from "sonner";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sun, Wind, Thermometer, AlertTriangle, Lightbulb, MapPin, BarChart2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from '@/components/ui/badge';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from '@/components/ui/button'; // Make sure Button is imported

// Data structure interfaces
interface EcoShieldData {
  temperature: number;
  description: string;
  uvIndex: number;
  aqi: number;
  ecoShieldGrade: string;
  locationName: string;
}

interface UserProfile {
    skinType: string | null;
}

interface Suggestion {
    id: number;
    grade: string;
    text: string;
}

interface HistoryData {
    id: number;
    date: string; // Keep as string from backend
    uvIndex: number;
    aqi: number;
    temperature: number;
}

// Today's hourly data structure (we will mock this for now)
interface HourlyData {
    time: string;
    uv: number;
    temp: number;
    aqi: number;
}

export default function MyShieldPage() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState<EcoShieldData | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [history, setHistory] = useState<HistoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartView, setChartView] = useState<'7days' | 'today'>('7days');

  // Mock data for today's hourly forecast
  const todayHourlyData: HourlyData[] = [
      { time: '6am', uv: 0, temp: 18, aqi: 2 }, { time: '9am', uv: 3, temp: 22, aqi: 2 },
      { time: '12pm', uv: 8, temp: 28, aqi: 3 }, { time: '3pm', uv: 7, temp: 27, aqi: 3 },
      { time: '6pm', uv: 2, temp: 24, aqi: 2 }, { time: '9pm', uv: 0, temp: 20, aqi: 1 },
  ];

  useEffect(() => {
    const fetchAllData = async () => {
      if (!isAuthenticated) {
          setLoading(false);
          setError("You must be logged in to view this page.");
          return;
      };

      setLoading(true);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          try {
            const [envResponse, historyResponse, profileResponse] = await Promise.all([
                apiClient.get<EcoShieldData>('/environment', { params: { lat: latitude, lon: longitude } }),
                apiClient.get<HistoryData[]>('/environment/history'),
                apiClient.get<UserProfile>('/users/me')
            ]);
            
            const ecoShieldData = envResponse.data;
            setData(ecoShieldData);
            
            const formattedHistory = historyResponse.data.map(item => ({
                ...item,
                date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            }));
            setHistory(formattedHistory);

            const skinType = profileResponse.data.skinType;

            if (ecoShieldData && ecoShieldData.ecoShieldGrade !== "N/A") {
                const suggestionResponse = await apiClient.get<Suggestion[]>('/suggestions', {
                    params: { 
                        grade: ecoShieldData.ecoShieldGrade,
                        skinType: skinType
                    }
                });
                setSuggestions(suggestionResponse.data);
            }
            
            setError(null);

          } catch (err: any) {
            console.error("Failed to fetch data:", err);
            setError("Could not fetch data. Please try again later.");
          } finally {
            setLoading(false);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          setError("Location access was denied. Please enable location services in your browser to use this feature.");
          setLoading(false);
        }
      );
    };

    fetchAllData();
    
  }, [isAuthenticated]);

  if (loading) {
    return <div className="container py-12 text-center">Fetching your personalized EcoShield data...</div>;
  }
  
  if (error) {
    return (
      <div className="container py-12">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const weeklyChartData = history.slice().reverse().map(item => ({
    name: item.date,
    uv: item.uvIndex,
    temp: item.temperature,
    aqi: item.aqi
  }));

  const chartData = chartView === '7days' ? weeklyChartData : todayHourlyData;
  const xAxisKey = chartView === '7days' ? 'name' : 'time';


  return (
    <div className="container py-12 space-y-8">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">MyShield Dashboard</h1>
        {data?.locationName && (
          <Badge variant="outline" className="text-lg py-1 px-4 border-blue-500/50 bg-blue-500/10 text-blue-300">
            <MapPin className="h-4 w-4 mr-2" />
            {data.locationName}
          </Badge>
        )}
      </div>

      {data && (
        <>
          <Card className="text-center bg-card/50">
            <CardHeader>
              <CardTitle className="text-2xl">Today's EcoShield Grade</CardTitle>
              <CardDescription>{data.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-8xl font-bold text-blue-500">{data.ecoShieldGrade}</div>
            </CardContent>
          </Card>
          
          {suggestions.length > 0 && (
             <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                <AccordionItem value="item-1">
                    <AccordionTrigger className="text-lg font-semibold text-amber-500 hover:no-underline rounded-lg px-4 data-[state=open]:bg-amber-500/10 data-[state=closed]:bg-amber-500/5 hover:bg-amber-500/10 transition-colors">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="h-5 w-5"/>
                            <span>Important Precautions for Today</span>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-4 px-4">
                        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                           {suggestions.map((tip) => (
                               <li key={tip.id}>{tip.text}</li>
                           ))}
                        </ul>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Temperature</CardTitle>
                <Thermometer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(data.temperature)}°C</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">UV Index</CardTitle>
                <Sun className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.uvIndex.toFixed(1)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Air Quality Index</CardTitle>
                <Wind className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.aqi} / 5</div>
              </CardContent>
            </Card>
          </div>

          {/* --- THIS IS THE NEW GRAPH SECTION --- */}
          <Card>
              <CardHeader>
                  <div className="flex justify-between items-center">
                      <div>
                          <CardTitle className="flex items-center gap-2">
                              <BarChart2 className="h-5 w-5 text-blue-500" />
                              Your Environmental History
                          </CardTitle>
                          <CardDescription>
                              Trends for UV Index, Temperature (°C), and Air Quality Index (AQI).
                          </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                          <Button variant={chartView === 'today' ? 'default' : 'outline'} onClick={() => setChartView('today')}>
                              Today
                          </Button>
                          <Button variant={chartView === '7days' ? 'default' : 'outline'} onClick={() => setChartView('7days')}>
                              7 Days
                          </Button>
                      </div>
                  </div>
              </CardHeader>
              <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                      <AreaChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                          <XAxis dataKey={xAxisKey} stroke="#888888" fontSize={12} />
                          <YAxis yAxisId="left" stroke="#888888" fontSize={12} />
                          <YAxis yAxisId="right" orientation="right" stroke="#888888" fontSize={12} />
                          <Tooltip
                              contentStyle={{
                                  backgroundColor: 'hsl(var(--background))',
                                  borderColor: 'hsl(var(--border))'
                              }}
                          />
                          <Area yAxisId="left" type="monotone" dataKey="temp" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} name="Temp (°C)" />
                          <Area yAxisId="right" type="monotone" dataKey="uv" stroke="#8884d8" fill="#8884d8" fillOpacity={0.1} name="UV Index" />
                          <Area yAxisId="right" type="monotone" dataKey="aqi" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.1} name="AQI" />
                      </AreaChart>
                  </ResponsiveContainer>
              </CardContent>
          </Card>
          {/* --- END OF NEW GRAPH SECTION --- */}
        </>
      )}
    </div>
  );
}