// Path: Client/src/pages/ProfilePage.tsx

import { useEffect, useState } from 'react';
import apiClient from '@/lib/apiClient';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Bell, Phone, Clock } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface UserProfile {
    id: number;
    username: string;
    email: string;
    skinType: string | null;
    age: number | null;
    gender: string | null;
    phoneNumber: string | null;
    notificationTime: string | null;
}

const skinTypes = [
    { value: "NORMAL", label: "Normal" }, { value: "OILY", label: "Oily" },
    { value: "DRY", label: "Dry" }, { value: "COMBINATION", label: "Combination" },
    { value: "SENSITIVE", label: "Sensitive" },
];

const genders = [
    { value: "MALE", label: "Male" }, { value: "FEMALE", label: "Female" },
    { value: "OTHER", label: "Other" }, { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
];

export default function ProfilePage() {
    const { isAuthenticated, loading: authLoading } = useAuth();
    
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [pageLoading, setPageLoading] = useState(true);

    // State for form fields
    const [age, setAge] = useState<string>('');
    const [gender, setGender] = useState<string>('');
    const [skinType, setSkinType] = useState<string>('');
    const [phoneNumber, setPhoneNumber] = useState<string>('');
    const [notificationTime, setNotificationTime] = useState<string>('');


    useEffect(() => {
        const fetchProfile = async () => {
            if (!authLoading && isAuthenticated) {
                try {
                    const response = await apiClient.get<UserProfile>('/users/me');
                    const userProfile = response.data;
                    setProfile(userProfile);
                    // Set initial form values
                    setAge(userProfile.age ? String(userProfile.age) : '');
                    setGender(userProfile.gender || '');
                    setSkinType(userProfile.skinType || '');
                    setPhoneNumber(userProfile.phoneNumber || '');
                    setNotificationTime(userProfile.notificationTime || '');
                } catch (error) {
                    console.error("Failed to fetch profile", error);
                    toast.error("Could not load your profile data.");
                } finally {
                    setPageLoading(false);
                }
            } else if (!authLoading) {
                setPageLoading(false);
            }
        };

        fetchProfile();
    }, [isAuthenticated, authLoading]);

    const handleSaveChanges = async () => {
        try {
            const updatedProfileData = {
                age: age ? parseInt(age, 10) : null,
                gender: gender || null,
                skinType: skinType || null,
                phoneNumber: phoneNumber || null,
                notificationTime: notificationTime || null,
            };
            
            const response = await apiClient.put<UserProfile>('/users/me', updatedProfileData);
            setProfile(response.data);
            toast.success("Profile updated successfully!");
        } catch (error) {
            console.error("Failed to update profile", error);
            toast.error("There was an error saving your profile.");
        }
    };

    if (authLoading || pageLoading) {
        return <div className="container py-12 text-center">Loading your profile...</div>;
    }

    if (!profile) {
        return <div className="container py-12 text-center">Could not load profile. Please log in again.</div>;
    }

    return (
        <div className="container py-12 max-w-4xl mx-auto space-y-8">
             <div className="text-center">
                <h1 className="text-4xl font-bold">Your Profile</h1>
                <p className="text-muted-foreground">Manage your personal information and notification settings.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Personal Information Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><User /> Personal Information</CardTitle>
                        <CardDescription>This helps us personalize your experience.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Username</Label>
                            <p className="text-muted-foreground">{profile.username}</p>
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <p className="text-muted-foreground">{profile.email}</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="age">Age</Label>
                            <Input id="age" type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="Enter your age" />
                        </div>
                        <div className="space-y-2">
                            <Label>Gender</Label>
                            <RadioGroup value={gender} onValueChange={setGender} className="flex flex-wrap gap-4">
                                {genders.map((g) => (
                                    <div key={g.value} className="flex items-center space-x-2">
                                        <RadioGroupItem value={g.value} id={`gender-${g.value}`} />
                                        <Label htmlFor={`gender-${g.value}`}>{g.label}</Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="skinType">Skin Type</Label>
                            <Select value={skinType} onValueChange={setSkinType}>
                                <SelectTrigger id="skinType"><SelectValue placeholder="Select your skin type" /></SelectTrigger>
                                <SelectContent>
                                    {skinTypes.map((type) => (
                                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Notification Settings Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Bell /> Notification Settings</CardTitle>
                        <CardDescription>Receive daily updates via Email and WhatsApp.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                         <div className="space-y-2">
                            <Label htmlFor="phoneNumber" className="flex items-center gap-2"><Phone className="h-4 w-4" /> WhatsApp Number</Label>
                            <Input
                                id="phoneNumber"
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="+919876543210"
                            />
                            <p className="text-xs text-muted-foreground">
                                Must include country code (e.g., +91 for India).
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="notificationTime" className="flex items-center gap-2"><Clock className="h-4 w-4" /> Preferred Time</Label>
                            <Input
                                id="notificationTime"
                                type="time"
                                value={notificationTime}
                                onChange={(e) => setNotificationTime(e.target.value)}
                            />
                             <p className="text-xs text-muted-foreground">
                                The time of day you want to receive your alert.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <div className="text-center">
                 <Button onClick={handleSaveChanges}>Save All Changes</Button>
            </div>
        </div>
    );
}