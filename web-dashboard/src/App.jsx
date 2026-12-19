import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  LayoutDashboard, Bell, Video, Users, UserRound,
  ShieldCheck, Clock, FileText, Settings, Search,
  ChevronRight, Eye, Map, Activity, CheckCircle2,
  ArrowUpRight, Menu, X, Grid2X2, Database,
  CircleCheck, MapPin, Plus, Filter, Download,
  Check, CircleAlert, RefreshCw, Power,
  UserPlus, CalendarDays, SlidersHorizontal,
  Trash2, Save, Camera, Shield, SearchCheck, Pencil, Play, Pause, SkipBack, SkipForward, Maximize2, QrCode, List, LayoutGrid, Radio, MoreHorizontal, LocateFixed
} from 'lucide-react'

import api from './api'
import './App.css'

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Live Alerts', icon: Bell, arrow: true },
  { name: 'Cameras', icon: Video, arrow: true },
  { name: 'Identities', icon: Users, arrow: true },
  { name: 'Officers', icon: UserRound, arrow: true },
  { name: 'Verification', icon: ShieldCheck, arrow: true },
  { name: 'History', icon: Clock, arrow: true },
  { name: 'Audit Logs', icon: FileText, arrow: true },
  { name: 'Settings', icon: Settings }
]

const initialAlerts = [
  {
    id: 'ALT-001',
    name: 'John Doe',
    camera: 'CAM-01',
    zone: 'Zone A',
    time: '10:42 AM',
    severity: 'High',
    status: 'Pending',
    age: 28,
    bloodGroup: 'O+',
    location: 'Main Entrance, Zone A',
    history: 'Theft',
    crimeYear: '2023',
    detectionDate: '05 Dec 2026',
    detectionTime: '10:42:00',
    confidence: '92.40%',
    crimeLevel: 'Medium',
    description: '',
    capturedPhoto: '',
    referencePhoto: ''
  },
  {
    id: 'ALT-002',
    name: 'Unknown Candidate',
    camera: 'CAM-02',
    zone: 'Zone B',
    time: '10:28 AM',
    severity: 'Medium',
    status: 'Pending',
    age: 'Not available',
    bloodGroup: 'Not available',
    location: 'North Gate, Zone B',
    history: 'Under verification',
    crimeYear: 'Not available',
    detectionDate: '05 Dec 2026',
    detectionTime: '10:28:00',
    confidence: '81.19%',
    crimeLevel: 'Low',
    description: '',
    capturedPhoto: '',
    referencePhoto: ''
  },
  {
    id: 'ALT-003',
    name: 'Robert Smith',
    camera: 'CAM-04',
    zone: 'Zone D',
    time: '09:54 AM',
    severity: 'High',
    status: 'Acknowledged',
    age: 34,
    bloodGroup: 'B+',
    location: 'Main Corridor, Zone D',
    history: 'Burglary',
    crimeYear: '2021',
    detectionDate: '05 Dec 2026',
    detectionTime: '09:54:00',
    confidence: '89.70%',
    crimeLevel: 'High',
    description: 'Previous officer review completed. Sample demonstration record.',
    capturedPhoto: '',
    referencePhoto: ''
  }
]

const initialCameras = [
  { id: 'CAM-01', name: 'Main Entrance', zone: 'Zone A', status: 'Online' },
  { id: 'CAM-02', name: 'North Gate', zone: 'Zone B', status: 'Online' },
  { id: 'CAM-03', name: 'Parking Area', zone: 'Zone C', status: 'Offline' },
  { id: 'CAM-04', name: 'Main Corridor', zone: 'Zone D', status: 'Online' }
]

const initialIdentities = [
  { id: 'ID-001', name: 'John Doe', category: 'Watchlist', added: '04 Dec 2026', status: 'Active' },
  { id: 'ID-002', name: 'Robert Smith', category: 'Person of Interest', added: '03 Dec 2026', status: 'Active' },
  { id: 'ID-003', name: 'Michael Brown', category: 'Watchlist', added: '02 Dec 2026', status: 'Under Review' }
]

const initialOfficers = [
  { id: 'OFF-001', name: 'Rahul Sharma', zone: 'Zone A', role: 'Senior Officer', status: 'On Duty' },
  { id: 'OFF-002', name: 'Amit Verma', zone: 'Zone B', role: 'Officer', status: 'On Duty' },
  { id: 'OFF-003', name: 'Priya Singh', zone: 'Zone D', role: 'Officer', status: 'Off Duty' }
]

const initialVerifications = [
  { id: 'VER-001', name: 'John Doe', camera: 'CAM-01', time: '10:42 AM', status: 'Pending' },
  { id: 'VER-002', name: 'Robert Smith', camera: 'CAM-04', time: '09:54 AM', status: 'Pending' },
  { id: 'VER-003', name: 'Michael Brown', camera: 'CAM-02', time: 'Yesterday', status: 'Verified' }
]

const initialActivities = [
  { text: 'System started successfully', time: 'Just now', icon: CheckCircle2 },
  { text: 'Camera CAM-04 is online', time: '2 min ago', icon: Video },
  { text: 'Officer assigned to Zone B', time: '5 min ago', icon: UserRound },
  { text: 'Identity database updated (3 records)', time: '12 min ago', icon: Database }
]

const initialZones = [
  { id: 'zone-a', name: 'Zone A', location: 'Main Entrance', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  { id: 'zone-b', name: 'Zone B', location: 'North Gate', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  { id: 'zone-c', name: 'Zone C', location: 'Hostel Area', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  { id: 'zone-d', name: 'Zone D', location: 'Admin Block', city: 'Mumbai', state: 'Maharashtra', country: 'India' }
]

const UI_TRANSLATIONS = {
  "hi": {
    "Dashboard": "डैशबोर्ड",
    "Live Alerts": "लाइव अलर्ट",
    "Cameras": "कैमरे",
    "Identities": "पहचान रिकॉर्ड",
    "Officers": "अधिकारी",
    "Verification": "सत्यापन",
    "History": "इतिहास",
    "Audit Logs": "ऑडिट लॉग",
    "Settings": "सेटिंग्स",
    "TEAM METAMORPH · SECURE ACCESS": "टीम मेटामॉर्फ · सुरक्षित प्रवेश",
    "AI-based Face Recognition & Candidate Alert System": "AI-आधारित चेहरा पहचान और उम्मीदवार अलर्ट सिस्टम",
    "Login via Existing Account": "मौजूदा खाते से लॉगिन करें",
    "Request an Account": "खाते का अनुरोध करें",
    "Welcome back": "वापसी पर स्वागत है",
    "Sign in to continue to your control room.": "कंट्रोल रूम में जाने के लिए साइन इन करें।",
    "Username": "यूज़रनेम",
    "Password": "पासवर्ड",
    "Login": "लॉगिन",
    "Forgot Password?": "पासवर्ड भूल गए?",
    "Email Address": "ईमेल पता",
    "Next": "आगे",
    "Confirm Your Password": "पासवर्ड की पुष्टि करें",
    "Back": "वापस",
    "Full Name": "पूरा नाम",
    "Age": "आयु",
    "Blood Group": "ब्लड ग्रुप",
    "Select": "चुनें",
    "Batch Number": "बैच नंबर",
    "Assigned Zone": "निर्धारित ज़ोन",
    "Select assigned zone": "निर्धारित ज़ोन चुनें",
    "Designation": "पद",
    "Employee ID": "कर्मचारी आईडी",
    "Phone Number": "फ़ोन नंबर",
    "Create Account": "खाता बनाएँ",
    "Reset password": "पासवर्ड रीसेट करें",
    "Continue": "जारी रखें",
    "Back to Login": "लॉगिन पर वापस जाएँ",
    "Authorized personnel only · Prototype authentication": "केवल अधिकृत कर्मचारी · प्रोटोटाइप प्रमाणीकरण",
    "Team MetaMorph": "टीम मेटामॉर्फ",
    "Police Control Room": "पुलिस कंट्रोल रूम",
    "System Online": "सिस्टम ऑनलाइन",
    "Control · Monitor · Verify": "नियंत्रण · निगरानी · सत्यापन",
    "View / Edit Officer Profile": "अधिकारी प्रोफ़ाइल देखें / संपादित करें",
    "Sign Out": "साइन आउट",
    "Quick Access": "त्वरित पहुँच",
    "Customize": "अनुकूलित करें",
    "Zone Overview": "ज़ोन का अवलोकन",
    "Last 24 Hours": "पिछले 24 घंटे",
    "Last 7 Days": "पिछले 7 दिन",
    "Last 30 Days": "पिछले 30 दिन",
    "Click map to explore locations": "स्थान देखने के लिए मानचित्र पर क्लिक करें",
    "System Activity": "सिस्टम गतिविधि",
    "Alert Records": "अलर्ट रिकॉर्ड",
    "Refresh": "रिफ़्रेश",
    "Acknowledge": "स्वीकार करें",
    "Completed": "पूर्ण",
    "Scan & Add": "स्कैन करें और जोड़ें",
    "Add New Camera": "नया कैमरा जोड़ें",
    "Add Zone": "ज़ोन जोड़ें",
    "Open Preview": "प्रीव्यू खोलें",
    "No cameras assigned to this zone yet.": "इस ज़ोन में अभी कोई कैमरा निर्धारित नहीं है।",
    "Register Identity": "पहचान पंजीकृत करें",
    "Registered Identities": "पंजीकृत पहचान",
    "Add Officer": "अधिकारी जोड़ें",
    "View": "देखें",
    "Edit": "संपादित करें",
    "No officers registered yet.": "अभी कोई अधिकारी पंजीकृत नहीं है।",
    "Verification Requests": "सत्यापन अनुरोध",
    "Pending": "लंबित",
    "Approve": "स्वीकृत करें",
    "Reject": "अस्वीकार करें",
    "Historical Records": "ऐतिहासिक रिकॉर्ड",
    "Retained": "सुरक्षित",
    "Archived Identity Records": "संग्रहीत पहचान रिकॉर्ड",
    "Restore": "पुनर्स्थापित करें",
    "Archived identity records will appear here.": "संग्रहीत पहचान रिकॉर्ड यहाँ दिखाई देंगे।",
    "Archived Officer Profiles": "संग्रहीत अधिकारी प्रोफ़ाइल",
    "Deleted officer profiles will appear here.": "हटाई गई अधिकारी प्रोफ़ाइल यहाँ दिखाई देंगी।",
    "Export": "निर्यात करें",
    "System Activity Logs": "सिस्टम गतिविधि लॉग",
    "General Preferences": "सामान्य प्राथमिकताएँ",
    "Save Preferences": "प्राथमिकताएँ सहेजें",
    "System Information": "सिस्टम जानकारी",
    "Application": "एप्लिकेशन",
    "Version": "संस्करण",
    "Team": "टीम",
    "Interface Status": "इंटरफ़ेस स्थिति",
    "Candidate & Detection Details": "उम्मीदवार और पहचान विवरण",
    "Review and correct the candidate record before submitting.": "जमा करने से पहले उम्मीदवार रिकॉर्ड की समीक्षा और सुधार करें।",
    "Low": "कम",
    "Medium": "मध्यम",
    "High": "उच्च",
    "Officer Assessment": "अधिकारी का आकलन",
    "Crime Level Assessment": "अपराध स्तर का आकलन",
    "Officer Description / Overview": "अधिकारी का विवरण / परिचय",
    "Officer Profile": "अधिकारी प्रोफ़ाइल",
    "Update your account and assigned duty details.": "अपने खाते और निर्धारित ड्यूटी का विवरण अपडेट करें।",
    "Cancel": "रद्द करें",
    "Save Profile": "प्रोफ़ाइल सहेजें",
    "Register a camera and assign it to a zone.": "कैमरा पंजीकृत करें और उसे ज़ोन दें।",
    "Camera ID": "कैमरा आईडी",
    "Camera Name": "कैमरे का नाम",
    "Assign Zone": "ज़ोन निर्धारित करें",
    "Camera Location": "कैमरे का स्थान",
    "Add Camera": "कैमरा जोड़ें",
    "Create New Zone": "नया ज़ोन बनाएँ",
    "Zone Name": "ज़ोन का नाम",
    "Street / Area": "सड़क / क्षेत्र",
    "City / Town": "शहर / कस्बा",
    "State": "राज्य",
    "PIN Code": "पिन कोड",
    "Country": "देश",
    "Create Zone": "ज़ोन बनाएँ",
    "Location Explorer": "स्थान एक्सप्लोरर",
    "View Level": "दृश्य स्तर",
    "India": "भारत",
    "Reference photographs": "संदर्भ फ़ोटो",
    "Click to enlarge": "बड़ा करने के लिए क्लिक करें",
    "No photo selected": "कोई फ़ोटो नहीं चुनी गई",
    "Remove photo": "फ़ोटो हटाएँ",
    "Personal details": "व्यक्तिगत विवरण",
    "Select blood group": "ब्लड ग्रुप चुनें",
    "Criminal history": "आपराधिक इतिहास",
    "No history added yet.": "अभी कोई इतिहास नहीं जोड़ा गया।",
    "Add another history": "एक और इतिहास जोड़ें",
    "Year": "वर्ष",
    "Date": "तारीख",
    "Offence": "अपराध",
    "No offence records added yet.": "अभी कोई अपराध रिकॉर्ड नहीं जोड़ा गया।",
    "Add another offence record": "एक और अपराध रिकॉर्ड जोड़ें",
    "Detailed description": "विस्तृत विवरण",
    "Description": "विवरण",
    "Registered By": "पंजीकरणकर्ता",
    "Assign Investigating Officer (optional)": "जाँच अधिकारी निर्धारित करें (वैकल्पिक)",
    "Not assigned yet": "अभी निर्धारित नहीं",
    "Officer photograph": "अधिकारी की फ़ोटो",
    "Upload officer photo": "अधिकारी की फ़ोटो अपलोड करें",
    "Personal & service details": "व्यक्तिगत और सेवा विवरण",
    "Mobile app login credentials": "मोबाइल ऐप लॉगिन विवरण",
    "App User ID": "ऐप यूज़र आईडी",
    "Confirm Password": "पासवर्ड की पुष्टि करें",
    "Suggest secure password": "सुरक्षित पासवर्ड सुझाएँ",
    "Access permissions": "पहुँच अनुमतियाँ",
    "Edit Profile & Access": "प्रोफ़ाइल और पहुँच संपादित करें",
    "Live View": "लाइव दृश्य",
    "Playback": "प्लेबैक",
    "From Time": "शुरू समय",
    "To Time": "समाप्ति समय",
    "Speed": "गति",
    "Selected Playback Time": "चयनित प्लेबैक समय",
    "No photo": "कोई फ़ोटो नहीं",
    "Identity Category": "पहचान श्रेणी",
    "Record Status": "रिकॉर्ड स्थिति",
    "Date Registered": "पंजीकरण की तारीख",
    "Assigned Investigating Officer": "निर्धारित जाँच अधिकारी",
    "Edit Record": "रिकॉर्ड संपादित करें",
    "Under Review": "समीक्षाधीन",
    "Set Active": "सक्रिय करें",
    "Close Case": "मामला बंद करें",
    "Archive / Delete": "संग्रहित करें / हटाएँ",
    "Awaiting camera / database integration": "कैमरा / डेटाबेस एकीकरण की प्रतीक्षा",
    "Prototype Interface · Sample Data Only": "प्रोटोटाइप इंटरफ़ेस · केवल नमूना डेटा",
    "Active Alerts": "सक्रिय अलर्ट",
    "Verified Today": "आज सत्यापित",
    "Total Cameras": "कुल कैमरे",
    "Assigned Officers": "निर्धारित अधिकारी",
    "Explore country, state, city and zones": "देश, राज्य, शहर और ज़ोन देखें",
    "Total Alerts": "कुल अलर्ट",
    "Acknowledged": "स्वीकार किया गया",
    "Edit officer review": "अधिकारी समीक्षा संपादित करें",
    "View alert details": "अलर्ट विवरण देखें",
    "Camera Management": "कैमरा प्रबंधन",
    "Online": "ऑनलाइन",
    "Offline": "ऑफ़लाइन",
    "Total Zones": "कुल ज़ोन",
    "Preview": "प्रीव्यू",
    "Criminal Identity Registry": "आपराधिक पहचान रजिस्टर",
    "Active · Apprehension Required": "सक्रिय · गिरफ्तारी आवश्यक",
    "Case Closed · History": "मामला बंद · इतिहास",
    "View full record": "पूरा रिकॉर्ड देखें",
    "Officer Management": "अधिकारी प्रबंधन",
    "Delete officer profile": "अधिकारी प्रोफ़ाइल हटाएँ",
    "Candidate Verification": "उम्मीदवार सत्यापन",
    "Activity History": "गतिविधि इतिहास",
    "View archived record": "संग्रहीत रिकॉर्ड देखें",
    "Permanently delete archived record": "संग्रहीत रिकॉर्ड स्थायी रूप से हटाएँ",
    "Permanently delete officer": "अधिकारी स्थायी रूप से हटाएँ",
    "System Settings": "सिस्टम सेटिंग्स",
    "Push Notifications": "पुश नोटिफ़िकेशन",
    "Alert Notifications": "अलर्ट नोटिफ़िकेशन",
    "Notification Sound": "नोटिफ़िकेशन ध्वनि",
    "Auto Refresh": "स्वचालित रिफ़्रेश",
    "Captured Photo": "कैप्चर की गई फ़ोटो",
    "Camera-detected image": "कैमरे से पहचानी गई छवि",
    "Reference Photo": "संदर्भ फ़ोटो",
    "Database reference image": "डेटाबेस संदर्भ छवि",
    "Search Case ID, Name, Camera, Zone...": "केस आईडी, नाम, कैमरा, ज़ोन खोजें...",
"Language": "भाषा",
"Active": "सक्रिय",
"Verified": "सत्यापित",
"Rejected": "अस्वीकृत",
"Unknown Candidate": "अज्ञात उम्मीदवार",
"Search": "खोजें",
"Apply": "लागू करें",
"Clear": "साफ़ करें",
"Close": "बंद करें",
"Delete": "हटाएँ",
"Save": "सहेजें",
"Add": "जोड़ें",
"Status": "स्थिति",
"Name": "नाम",
"Location": "स्थान",
"Camera": "कैमरा",
"Zone": "ज़ोन",
"Time": "समय",
"Date & Time": "तारीख और समय",
"No records found": "कोई रिकॉर्ड नहीं मिला",
"No data available": "कोई डेटा उपलब्ध नहीं",
"Loading...": "लोड हो रहा है...",
"System started successfully": "सिस्टम सफलतापूर्वक शुरू हुआ",
"Camera status updated": "कैमरे की स्थिति अपडेट हुई",
"Officer profile updated successfully": "अधिकारी प्रोफ़ाइल सफलतापूर्वक अपडेट हुई",
"Alert acknowledged successfully": "अलर्ट सफलतापूर्वक स्वीकार किया गया",
"Record added successfully": "रिकॉर्ड सफलतापूर्वक जोड़ा गया",
"Please select an image file": "कृपया इमेज फ़ाइल चुनें",
"Passwords do not match": "पासवर्ड मेल नहीं खाते",
"Enter a valid officer email": "मान्य अधिकारी ईमेल दर्ज करें",
"Phone number is required": "फ़ोन नंबर आवश्यक है",
"Officer name is required": "अधिकारी का नाम आवश्यक है",
"This email or app user ID is already registered": "यह ईमेल या ऐप यूज़र आईडी पहले से पंजीकृत है",
"Camera Management": "कैमरा प्रबंधन"
  },
  "te": {
    "Dashboard": "డాష్‌బోర్డ్",
    "Live Alerts": "లైవ్ అలర్ట్‌లు",
    "Cameras": "కెమెరాలు",
    "Identities": "గుర్తింపు రికార్డులు",
    "Officers": "అధికారులు",
    "Verification": "ధృవీకరణ",
    "History": "చరిత్ర",
    "Audit Logs": "ఆడిట్ లాగ్‌లు",
    "Settings": "సెట్టింగ్‌లు",
    "TEAM METAMORPH · SECURE ACCESS": "టీమ్ మెటామార్ఫ్ · సురక్షిత ప్రవేశం",
    "AI-based Face Recognition & Candidate Alert System": "AI ఆధారిత ముఖ గుర్తింపు మరియు అభ్యర్థి హెచ్చరిక వ్యవస్థ",
    "Login via Existing Account": "ఇప్పటికే ఉన్న ఖాతాతో లాగిన్",
    "Request an Account": "ఖాతా కోసం అభ్యర్థించండి",
    "Welcome back": "తిరిగి స్వాగతం",
    "Sign in to continue to your control room.": "కంట్రోల్ రూమ్‌కు వెళ్లడానికి సైన్ ఇన్ చేయండి.",
    "Username": "యూజర్ పేరు",
    "Password": "పాస్‌వర్డ్",
    "Login": "లాగిన్",
    "Forgot Password?": "పాస్‌వర్డ్ మర్చిపోయారా?",
    "Email Address": "ఇమెయిల్ చిరునామా",
    "Next": "తదుపరి",
    "Confirm Your Password": "పాస్‌వర్డ్‌ను నిర్ధారించండి",
    "Back": "వెనుకకు",
    "Full Name": "పూర్తి పేరు",
    "Age": "వయస్సు",
    "Blood Group": "రక్త గ్రూప్",
    "Select": "ఎంచుకోండి",
    "Batch Number": "బ్యాచ్ నంబర్",
    "Assigned Zone": "కేటాయించిన జోన్",
    "Select assigned zone": "కేటాయించిన జోన్‌ను ఎంచుకోండి",
    "Designation": "హోదా",
    "Employee ID": "ఉద్యోగి ID",
    "Phone Number": "ఫోన్ నంబర్",
    "Create Account": "ఖాతా సృష్టించండి",
    "Reset password": "పాస్‌వర్డ్ రీసెట్",
    "Continue": "కొనసాగించండి",
    "Back to Login": "లాగిన్‌కు తిరిగి వెళ్లండి",
    "Authorized personnel only · Prototype authentication": "అధీకృత సిబ్బందికి మాత్రమే · నమూనా ధృవీకరణ",
    "Team MetaMorph": "టీమ్ మెటామార్ఫ్",
    "Police Control Room": "పోలీస్ కంట్రోల్ రూమ్",
    "System Online": "సిస్టమ్ ఆన్‌లైన్",
    "Control · Monitor · Verify": "నియంత్రణ · పర్యవేక్షణ · ధృవీకరణ",
    "View / Edit Officer Profile": "అధికారి ప్రొఫైల్ చూడండి / సవరించండి",
    "Sign Out": "సైన్ అవుట్",
    "Quick Access": "త్వరిత ప్రాప్యత",
    "Customize": "అనుకూలీకరించండి",
    "Zone Overview": "జోన్ అవలోకనం",
    "Last 24 Hours": "గత 24 గంటలు",
    "Last 7 Days": "గత 7 రోజులు",
    "Last 30 Days": "గత 30 రోజులు",
    "Click map to explore locations": "ప్రాంతాలను చూడటానికి మ్యాప్‌పై క్లిక్ చేయండి",
    "System Activity": "సిస్టమ్ కార్యకలాపాలు",
    "Alert Records": "అలర్ట్ రికార్డులు",
    "Refresh": "రిఫ్రెష్",
    "Acknowledge": "అంగీకరించండి",
    "Completed": "పూర్తయింది",
    "Scan & Add": "స్కాన్ చేసి జోడించండి",
    "Add New Camera": "కొత్త కెమెరా జోడించండి",
    "Add Zone": "జోన్ జోడించండి",
    "Open Preview": "ప్రివ్యూ తెరవండి",
    "No cameras assigned to this zone yet.": "ఈ జోన్‌కు ఇంకా కెమెరాలు కేటాయించలేదు.",
    "Register Identity": "గుర్తింపును నమోదు చేయండి",
    "Registered Identities": "నమోదైన గుర్తింపులు",
    "Add Officer": "అధికారిని జోడించండి",
    "View": "చూడండి",
    "Edit": "సవరించండి",
    "No officers registered yet.": "ఇంకా అధికారులు నమోదు కాలేదు.",
    "Verification Requests": "ధృవీకరణ అభ్యర్థనలు",
    "Pending": "పెండింగ్",
    "Approve": "ఆమోదించండి",
    "Reject": "తిరస్కరించండి",
    "Historical Records": "చారిత్రక రికార్డులు",
    "Retained": "భద్రపరచబడింది",
    "Archived Identity Records": "ఆర్కైవ్ చేసిన గుర్తింపు రికార్డులు",
    "Restore": "పునరుద్ధరించండి",
    "Archived identity records will appear here.": "ఆర్కైవ్ చేసిన గుర్తింపు రికార్డులు ఇక్కడ కనిపిస్తాయి.",
    "Archived Officer Profiles": "ఆర్కైవ్ చేసిన అధికారి ప్రొఫైళ్లు",
    "Deleted officer profiles will appear here.": "తొలగించిన అధికారి ప్రొఫైళ్లు ఇక్కడ కనిపిస్తాయి.",
    "Export": "ఎగుమతి",
    "System Activity Logs": "సిస్టమ్ కార్యకలాపాల లాగ్‌లు",
    "General Preferences": "సాధారణ ప్రాధాన్యతలు",
    "Save Preferences": "ప్రాధాన్యతలను సేవ్ చేయండి",
    "System Information": "సిస్టమ్ సమాచారం",
    "Application": "అప్లికేషన్",
    "Version": "వెర్షన్",
    "Team": "టీమ్",
    "Interface Status": "ఇంటర్‌ఫేస్ స్థితి",
    "Candidate & Detection Details": "అభ్యర్థి మరియు గుర్తింపు వివరాలు",
    "Review and correct the candidate record before submitting.": "సమర్పించే ముందు అభ్యర్థి రికార్డును పరిశీలించి సరిచేయండి.",
    "Low": "తక్కువ",
    "Medium": "మధ్యస్థ",
    "High": "అధిక",
    "Officer Assessment": "అధికారి అంచనా",
    "Crime Level Assessment": "నేర స్థాయి అంచనా",
    "Officer Description / Overview": "అధికారి వివరణ / అవలోకనం",
    "Officer Profile": "అధికారి ప్రొఫైల్",
    "Update your account and assigned duty details.": "మీ ఖాతా మరియు కేటాయించిన విధి వివరాలను నవీకరించండి.",
    "Cancel": "రద్దు",
    "Save Profile": "ప్రొఫైల్ సేవ్ చేయండి",
    "Register a camera and assign it to a zone.": "కెమెరాను నమోదు చేసి జోన్‌ను కేటాయించండి.",
    "Camera ID": "కెమెరా ID",
    "Camera Name": "కెమెరా పేరు",
    "Assign Zone": "జోన్ కేటాయించండి",
    "Camera Location": "కెమెరా స్థానం",
    "Add Camera": "కెమెరా జోడించండి",
    "Create New Zone": "కొత్త జోన్ సృష్టించండి",
    "Zone Name": "జోన్ పేరు",
    "Street / Area": "వీధి / ప్రాంతం",
    "City / Town": "నగరం / పట్టణం",
    "State": "రాష్ట్రం",
    "PIN Code": "పిన్ కోడ్",
    "Country": "దేశం",
    "Create Zone": "జోన్ సృష్టించండి",
    "Location Explorer": "ప్రాంతాల అన్వేషణ",
    "View Level": "వీక్షణ స్థాయి",
    "India": "భారతదేశం",
    "Reference photographs": "సూచన ఫోటోలు",
    "Click to enlarge": "పెద్దదిగా చూడటానికి క్లిక్ చేయండి",
    "No photo selected": "ఫోటో ఎంచుకోలేదు",
    "Remove photo": "ఫోటో తొలగించండి",
    "Personal details": "వ్యక్తిగత వివరాలు",
    "Select blood group": "రక్త గ్రూప్ ఎంచుకోండి",
    "Criminal history": "నేర చరిత్ర",
    "No history added yet.": "ఇంకా చరిత్ర జోడించలేదు.",
    "Add another history": "మరొక చరిత్ర జోడించండి",
    "Year": "సంవత్సరం",
    "Date": "తేదీ",
    "Offence": "నేరం",
    "No offence records added yet.": "ఇంకా నేర రికార్డులు జోడించలేదు.",
    "Add another offence record": "మరొక నేర రికార్డు జోడించండి",
    "Detailed description": "వివరణాత్మక వివరాలు",
    "Description": "వివరణ",
    "Registered By": "నమోదు చేసినవారు",
    "Assign Investigating Officer (optional)": "దర్యాప్తు అధికారిని కేటాయించండి (ఐచ్ఛికం)",
    "Not assigned yet": "ఇంకా కేటాయించలేదు",
    "Officer photograph": "అధికారి ఫోటో",
    "Upload officer photo": "అధికారి ఫోటో అప్‌లోడ్ చేయండి",
    "Personal & service details": "వ్యక్తిగత మరియు సేవా వివరాలు",
    "Mobile app login credentials": "మొబైల్ యాప్ లాగిన్ వివరాలు",
    "App User ID": "యాప్ యూజర్ ID",
    "Confirm Password": "పాస్‌వర్డ్ నిర్ధారించండి",
    "Suggest secure password": "సురక్షిత పాస్‌వర్డ్ సూచించండి",
    "Access permissions": "ప్రవేశ అనుమతులు",
    "Edit Profile & Access": "ప్రొఫైల్ మరియు ప్రవేశాన్ని సవరించండి",
    "Live View": "లైవ్ వీక్షణ",
    "Playback": "ప్లేబ్యాక్",
    "From Time": "ప్రారంభ సమయం",
    "To Time": "ముగింపు సమయం",
    "Speed": "వేగం",
    "Selected Playback Time": "ఎంచుకున్న ప్లేబ్యాక్ సమయం",
    "No photo": "ఫోటో లేదు",
    "Identity Category": "గుర్తింపు వర్గం",
    "Record Status": "రికార్డు స్థితి",
    "Date Registered": "నమోదు తేదీ",
    "Assigned Investigating Officer": "కేటాయించిన దర్యాప్తు అధికారి",
    "Edit Record": "రికార్డును సవరించండి",
    "Under Review": "పరిశీలనలో ఉంది",
    "Set Active": "సక్రియం చేయండి",
    "Close Case": "కేసు మూసివేయండి",
    "Archive / Delete": "ఆర్కైవ్ / తొలగించండి",
    "Awaiting camera / database integration": "కెమెరా / డేటాబేస్ అనుసంధానం కోసం వేచి ఉంది",
    "Prototype Interface · Sample Data Only": "నమూనా ఇంటర్‌ఫేస్ · నమూనా డేటా మాత్రమే",
    "Active Alerts": "క్రియాశీల అలర్ట్‌లు",
    "Verified Today": "ఈరోజు ధృవీకరించినవి",
    "Total Cameras": "మొత్తం కెమెరాలు",
    "Assigned Officers": "కేటాయించిన అధికారులు",
    "Explore country, state, city and zones": "దేశం, రాష్ట్రం, నగరం మరియు జోన్‌లను చూడండి",
    "Total Alerts": "మొత్తం అలర్ట్‌లు",
    "Acknowledged": "అంగీకరించబడింది",
    "Edit officer review": "అధికారి సమీక్షను సవరించండి",
    "View alert details": "అలర్ట్ వివరాలు చూడండి",
    "Camera Management": "కెమెరా నిర్వహణ",
    "Online": "ఆన్‌లైన్",
    "Offline": "ఆఫ్‌లైన్",
    "Total Zones": "మొత్తం జోన్‌లు",
    "Preview": "ప్రివ్యూ",
    "Criminal Identity Registry": "నేరస్థుల గుర్తింపు రిజిస్ట్రీ",
    "Active · Apprehension Required": "క్రియాశీలం · పట్టుకోవడం అవసరం",
    "Case Closed · History": "కేసు మూసివేయబడింది · చరిత్ర",
    "View full record": "పూర్తి రికార్డు చూడండి",
    "Officer Management": "అధికారి నిర్వహణ",
    "Delete officer profile": "అధికారి ప్రొఫైల్ తొలగించండి",
    "Candidate Verification": "అభ్యర్థి ధృవీకరణ",
    "Activity History": "కార్యకలాపాల చరిత్ర",
    "View archived record": "ఆర్కైవ్ రికార్డు చూడండి",
    "Permanently delete archived record": "ఆర్కైవ్ రికార్డును శాశ్వతంగా తొలగించండి",
    "Permanently delete officer": "అధికారిని శాశ్వతంగా తొలగించండి",
    "System Settings": "సిస్టమ్ సెట్టింగ్‌లు",
    "Push Notifications": "పుష్ నోటిఫికేషన్‌లు",
    "Alert Notifications": "అలర్ట్ నోటిఫికేషన్‌లు",
    "Notification Sound": "నోటిఫికేషన్ శబ్దం",
    "Auto Refresh": "ఆటో రిఫ్రెష్",
    "Captured Photo": "క్యాప్చర్ చేసిన ఫోటో",
    "Camera-detected image": "కెమెరా గుర్తించిన చిత్రం",
    "Reference Photo": "సూచన ఫోటో",
    "Database reference image": "డేటాబేస్ సూచన చిత్రం",
    "Search Case ID, Name, Camera, Zone...": "కేసు ID, పేరు, కెమెరా, జోన్ వెతకండి...",
"Language": "భాష",
"Active": "క్రియాశీలం",
"Verified": "ధృవీకరించబడింది",
"Rejected": "తిరస్కరించబడింది",
"Unknown Candidate": "తెలియని అభ్యర్థి",
"Search": "వెతకండి",
"Apply": "వర్తింపజేయండి",
"Clear": "తొలగించండి",
"Close": "మూసివేయండి",
"Delete": "తొలగించండి",
"Save": "సేవ్ చేయండి",
"Add": "జోడించండి",
"Status": "స్థితి",
"Name": "పేరు",
"Location": "స్థానం",
"Camera": "కెమెరా",
"Zone": "జోన్",
"Time": "సమయం",
"Date & Time": "తేదీ మరియు సమయం",
"No records found": "రికార్డులు కనబడలేదు",
"No data available": "డేటా అందుబాటులో లేదు",
"Loading...": "లోడ్ అవుతోంది...",
"System started successfully": "సిస్టమ్ విజయవంతంగా ప్రారంభమైంది",
"Camera status updated": "కెమెరా స్థితి నవీకరించబడింది",
"Officer profile updated successfully": "అధికారి ప్రొఫైల్ విజయవంతంగా నవీకరించబడింది",
"Alert acknowledged successfully": "అలర్ట్ విజయవంతంగా అంగీకరించబడింది",
"Record added successfully": "రికార్డు విజయవంతంగా జోడించబడింది",
"Please select an image file": "దయచేసి ఇమేజ్ ఫైల్ ఎంచుకోండి",
"Passwords do not match": "పాస్‌వర్డ్‌లు సరిపోలడం లేదు",
"Enter a valid officer email": "చెల్లుబాటు అయ్యే అధికారి ఇమెయిల్ నమోదు చేయండి",
"Phone number is required": "ఫోన్ నంబర్ అవసరం",
"Officer name is required": "అధికారి పేరు అవసరం",
"This email or app user ID is already registered": "ఈ ఇమెయిల్ లేదా యాప్ యూజర్ ID ఇప్పటికే నమోదైంది"
  }
}


function App() {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('crimevision-language') || 'en' } catch { return 'en' }
  })
  const translateText = (value, lang) => {
    const source = String(value || '')
    if (lang === 'en') return source
    const dictionary = UI_TRANSLATIONS[lang] || {}
    const trimmed = source.trim()
    const translated = dictionary[trimmed]
    if (!translated) return source
    return source.replace(trimmed, translated)
  }
  const languageControl = (
    <div className="cv-language-switch" style={{position:'fixed',top:14,right:18,zIndex:99999,display:'flex',alignItems:'center',gap:8,background:'#fff',padding:'7px 10px',border:'1px solid #dbe2ea',borderRadius:10,boxShadow:'0 3px 14px rgba(15,23,42,.12)',color:'#172033'}}>
      <span style={{fontSize:13,fontWeight:600}}>Language</span>
      <select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value)} style={{border:0,background:'transparent',fontSize:13,fontWeight:600,outline:'none',color:'#172033',cursor:'pointer'}}>
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
        <option value="te">తెలుగు</option>
      </select>
    </div>
  )

  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem('crimevision-session') === 'active' && Boolean(localStorage.getItem('crimevision_token')))
  const translationTextNodes = useRef(new Set())
  const translationAttributeNodes = useRef(new Set())
  const translationOriginals = useRef(new WeakMap())
  const translationLastApplied = useRef(new WeakMap())
  const translationAttributeOriginals = useRef(new WeakMap())
  const translationLastAttributes = useRef(new WeakMap())
  const activeLanguage = useRef(language)

  const applyTranslationToNode = (node, lang) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const current = node.nodeValue
      if (!translationOriginals.current.has(node) || translationLastApplied.current.get(node) !== current) {
        translationOriginals.current.set(node, current)
      }
      const next = translateText(translationOriginals.current.get(node), lang)
      if (current !== next) node.nodeValue = next
      translationLastApplied.current.set(node, next)
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    const attrs = ['placeholder', 'title', 'aria-label', 'alt']
    let originals = translationAttributeOriginals.current.get(node)
    let last = translationLastAttributes.current.get(node) || {}
    for (const attr of attrs) {
      if (!node.hasAttribute(attr)) continue
      if (!originals) { originals = {}; translationAttributeOriginals.current.set(node, originals) }
      const current = node.getAttribute(attr)
      if (originals[attr] === undefined || last[attr] !== current) originals[attr] = current
      const next = translateText(originals[attr], lang)
      if (current !== next) node.setAttribute(attr, next)
      last[attr] = next
    }
    translationLastAttributes.current.set(node, last)
  }

  const collectTranslationNodes = (node, lang) => {
    if (node.nodeType === Node.TEXT_NODE) {
      translationTextNodes.current.add(node)
      applyTranslationToNode(node, lang)
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    if (node.tagName !== 'OPTION') {
      const attrs = ['placeholder', 'title', 'aria-label', 'alt']
      if (attrs.some(attr => node.hasAttribute(attr))) translationAttributeNodes.current.add(node)
      applyTranslationToNode(node, lang)
      node.childNodes.forEach(child => collectTranslationNodes(child, lang))
    }
  }

  useLayoutEffect(() => {
    try { localStorage.setItem('crimevision-language', language) } catch {}
    activeLanguage.current = language
    for (const node of translationTextNodes.current) {
      if (!node.isConnected) { translationTextNodes.current.delete(node); continue }
      applyTranslationToNode(node, language)
    }
    for (const node of translationAttributeNodes.current) {
      if (!node.isConnected) { translationAttributeNodes.current.delete(node); continue }
      applyTranslationToNode(node, language)
    }
  }, [language])

  useEffect(() => {
    const root = document.querySelector('.auth-screen, .app-shell')
    if (!root) return
    translationTextNodes.current.clear()
    translationAttributeNodes.current.clear()
    collectTranslationNodes(root, activeLanguage.current)
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') {
          translationTextNodes.current.add(record.target)
          applyTranslationToNode(record.target, activeLanguage.current)
        } else if (record.type === 'attributes') {
          translationAttributeNodes.current.add(record.target)
          applyTranslationToNode(record.target, activeLanguage.current)
        } else {
          record.addedNodes.forEach(node => collectTranslationNodes(node, activeLanguage.current))
        }
      }
    })
    observer.observe(root, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label', 'alt']
    })
    return () => observer.disconnect()
  }, [isAuthenticated])
  const [authMode, setAuthMode] = useState('welcome')
  const [authStep, setAuthStep] = useState(1)
  const [authDraft, setAuthDraft] = useState({ username: '', email: '', password: '', confirmPassword: '' })
  const [playbackFrom, setPlaybackFrom] = useState('00:00:00')
  const [playbackTo, setPlaybackTo] = useState('23:59:59')
  const [playbackPosition, setPlaybackPosition] = useState(0)
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(() => { try { return JSON.parse(sessionStorage.getItem('crimevision-user') || 'null') } catch { return null } })
  const [profileDraft, setProfileDraft] = useState(null)
  const [active, setActive] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [period, setPeriod] = useState('Last 24 Hours')

const [alerts, setAlerts] = useState(initialAlerts)
  const [cameras, setCameras] = useState(initialCameras.map(c => ({ ...c, location: c.location || '', streamUrl: c.streamUrl || '' })))
  const [zones, setZones] = useState(initialZones)
  const [showAllZones, setShowAllZones] = useState(false)
  const [mapLevel, setMapLevel] = useState('country')
  const [mapCountry, setMapCountry] = useState('India')
  const [mapState, setMapState] = useState('Maharashtra')
  const [mapCity, setMapCity] = useState('Mumbai')
  const [selectedZone, setSelectedZone] = useState('')
  const [expandedZones, setExpandedZones] = useState(initialZones.map(z => z.name))
  const [cameraTab, setCameraTab] = useState('live')
  const [cameraPlaying, setCameraPlaying] = useState(true)
  const [workerCameraStatus, setWorkerCameraStatus] = useState('starting')
  const [workerCameraEnabled, setWorkerCameraEnabled] = useState(true)
  const [workerCameraError, setWorkerCameraError] = useState('')
  const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0 })
  const [dragOrigin, setDragOrigin] = useState(null)
  const [identities, setIdentities] = useState(() => { try { return JSON.parse(localStorage.getItem('crimevision-identities')) || initialIdentities.map(item => ({ ...item, age: '', bloodGroup: '', criminalHistory: [], crimeEvents: [], description: '', photos: {}, registeredBy: 'Legacy record', assignedOfficer: '', assignedOfficerId: '' })) } catch { return initialIdentities } })
  useEffect(() => {
    if (!isAuthenticated || !localStorage.getItem('crimevision_token')) return
    let cancelled = false
    const loadIdentities = async () => {
      try {
        const response = await api.get('/api/criminals')
        if (cancelled) return
        setIdentities((response.data.criminals || []).map(criminal => ({
          id: String(criminal.criminal_id), backendCriminalId: criminal.criminal_id,
          name: criminal.full_name, status: criminal.status,
          consentGiven: Boolean(criminal.consent_given), age: '', assignedOfficer: '',
          added: criminal.created_at ? new Date(criminal.created_at).toLocaleDateString('en-GB') : '',
          photos: criminal.photos || {},
        })))
      } catch (error) { console.error('Failed to load identities:', error) }
    }
    loadIdentities()
    return () => { cancelled = true }
  }, [isAuthenticated])
  const [deletedIdentities, setDeletedIdentities] = useState(() => { try { return JSON.parse(localStorage.getItem('crimevision-archived-identities') || '[]') } catch { return [] } })
  const [identityDraft, setIdentityDraft] = useState(null)
  const [identityEditId, setIdentityEditId] = useState(null)
  const [identityStep, setIdentityStep] = useState(0)
  const [identityViewStep, setIdentityViewStep] = useState(0)
  const [photoViewer, setPhotoViewer] = useState(null)
  const [photoViewerPosition, setPhotoViewerPosition] = useState({ x: 80, y: 80 })
  const [photoDrag, setPhotoDrag] = useState(null)
  const [officers, setOfficers] = useState(() => { try { return JSON.parse(localStorage.getItem('crimevision-officers') || 'null') || initialOfficers } catch { return initialOfficers } })
  const [archivedOfficers, setArchivedOfficers] = useState(() => { try { return JSON.parse(localStorage.getItem('crimevision-archived-officers') || '[]') } catch { return [] } })
  const [officerStep, setOfficerStep] = useState(0)
  const [officerDraft, setOfficerDraft] = useState(null)
  const [officerEditId, setOfficerEditId] = useState(null)
  const [selectedOfficer, setSelectedOfficer] = useState(null)
  const [officerViewStep, setOfficerViewStep] = useState(0)
  const [showOfficerPassword, setShowOfficerPassword] = useState(false)
  const [showOfficerConfirmPassword, setShowOfficerConfirmPassword] = useState(false)
  const [officerResetMode, setOfficerResetMode] = useState(false)
  const [verifications, setVerifications] = useState([])
  const [serverHistory, setServerHistory] = useState([])
  const [serverAuditLogs, setServerAuditLogs] = useState([])
  
  const [modal, setModal] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [alertModalMode, setAlertModalMode] = useState('review')
  const [alertDraft, setAlertDraft] = useState(null)
  const [detailsEditing, setDetailsEditing] = useState(false)
  const [toast, setToast] = useState('')

  const [settingsLoaded, setSettingsLoaded] = useState(false)
  const [settings, setSettings] = useState({
    notifications: true,
    alerts: true,
    sound: false,
    autoRefresh: true
  })

  // Fetch only alert data so new detections appear without reloading the page
  // or repeatedly requesting unrelated dashboard modules.
  const fetchLatestAlerts = async () => {
    const response = await api.get('/api/alerts')
    const rows = response.data.alerts || []

    setAlerts(rows.map(item => ({
      id: `ALT-${item.alert_id}`,
      alertId: item.alert_id,
      candidateId: item.candidate_id,
      name: item.full_name,
      camera: item.camera_name || `CAM-${item.camera_id}`,
      zone: item.zone || 'Not available',
      time: item.detected_at ? new Date(item.detected_at).toLocaleTimeString() : '',
      severity: item.priority,
      status: String(item.status).toLowerCase() === 'verified'
        ? 'Verified'
        : String(item.status).toLowerCase() === 'acknowledged'
          ? 'Acknowledged'
          : 'Pending',
      location: item.location || 'Not available',
      capturedPhoto: item.snapshot_path
        ? `${api.defaults.baseURL}/${String(item.snapshot_path).replace(/\\/g, '/')}`
        : null,
      referencePhoto: item.reference_photo_path
        ? `${api.defaults.baseURL}/${String(item.reference_photo_path).replace(/\\/g, '/').replace(/^\/+/, '')}`
        : null,
      confidence: `${Number(item.similarity_score || 0).toFixed(2)}%`,
      similarityScore: Number(item.similarity_score || 0),
      detectionDate: item.detected_at ? new Date(item.detected_at).toLocaleDateString() : '',
      detectionTime: item.detected_at ? new Date(item.detected_at).toLocaleTimeString() : '',
    })))

    setVerifications(rows.map(item => ({
      id: `ALT-${item.alert_id}`,
      name: item.full_name,
      camera: item.camera_name || `CAM-${item.camera_id}`,
      time: item.detected_at ? new Date(item.detected_at).toLocaleTimeString() : '',
      status: String(item.status).toLowerCase() === 'verified' ? 'Verified' : 'Pending'
    })))

    return rows.length
  }

  useEffect(() => {
    if (!isAuthenticated || !localStorage.getItem('crimevision_token')) return
    let cancelled = false
    const loadWorkspace = async () => {
      try {
        const [statusResponse, alertsResponse, camerasResponse, zonesResponse, officersResponse, historyResponse, auditResponse] = await Promise.all([
          api.get('/api/status'), api.get('/api/alerts'), api.get('/api/cameras'), api.get('/api/zones'), (String(currentUser?.role || '').toLowerCase() === 'admin' ? api.get('/api/officers') : Promise.resolve({ data: { officers: [] } })), api.get('/api/history'), (String(currentUser?.role || '').toLowerCase() === 'admin' ? api.get('/api/audit-logs') : Promise.resolve({ data: { logs: [] } }))
        ])
        if (cancelled) return
        console.info('CrimeVision backend connected:', statusResponse.data)
        const rows = alertsResponse.data.alerts || []
        setAlerts(rows.map(item => ({
          id: `ALT-${item.alert_id}`, alertId: item.alert_id, candidateId: item.candidate_id,
          name: item.full_name, camera: item.camera_name || `CAM-${item.camera_id}`,
          zone: item.zone || 'Not available', time: item.detected_at ? new Date(item.detected_at).toLocaleTimeString() : '',
          severity: item.priority, status: String(item.status).toLowerCase() === 'verified' ? 'Verified' : String(item.status).toLowerCase() === 'acknowledged' ? 'Acknowledged' : 'Pending',
          location: item.location || 'Not available',
          capturedPhoto: item.snapshot_path ? `${api.defaults.baseURL}/${String(item.snapshot_path).replace(/\\/g, '/')}` : null,
          referencePhoto: item.reference_photo_path ? `${api.defaults.baseURL}/${String(item.reference_photo_path).replace(/\\/g, '/').replace(/^\/+/, '')}` : null,
          confidence: `${Number(item.similarity_score || 0).toFixed(2)}%`, similarityScore: Number(item.similarity_score || 0),
          detectionDate: item.detected_at ? new Date(item.detected_at).toLocaleDateString() : '',
          detectionTime: item.detected_at ? new Date(item.detected_at).toLocaleTimeString() : '',
        })))
        setVerifications(rows.map(item => ({ id: `ALT-${item.alert_id}`, name: item.full_name, camera: item.camera_name || `CAM-${item.camera_id}`, time: item.detected_at ? new Date(item.detected_at).toLocaleTimeString() : '', status: String(item.status).toLowerCase() === 'verified' ? 'Verified' : 'Pending' })))
        {
          setCameras((camerasResponse.data.cameras || []).map(c => ({ id: `CAM-${String(c.camera_id).padStart(2,'0')}`, backendId: c.camera_id, name: c.camera_name, zone: c.zone || 'Unassigned', location: c.location || '', status: 'Offline', streamUrl: '' })))
        }
        setZones((zonesResponse.data.zones || []).map(z => ({ ...z, id: `zone-${z.zone_id}` })))
        setServerHistory(historyResponse.data.history || [])
        if (String(currentUser?.role || '').toLowerCase() === 'admin') setServerAuditLogs(auditResponse.data.logs || [])
        if (String(currentUser?.role || '').toLowerCase() === 'admin') {
          setOfficers((officersResponse.data.officers || []).map(o => ({ id: `OFF-${String(o.officer_id).padStart(3,'0')}`, backendId: o.officer_id, name: o.full_name, username: o.username, role: o.designation || o.role, zone: o.zone || 'Unassigned', email: o.email || '', phone: o.phone || '', employeeId: o.employee_id || '', age: o.age || '', bloodGroup: o.blood_group || '', batchNo: o.batch_no || '', status: o.is_active ? 'On Duty' : 'Inactive', password: '' })))
        } else { setOfficers([]) }
      } catch (error) {
        if (!cancelled) console.error('Workspace data load failed:', error.response?.data?.detail || error.message)
      }
    }
    loadWorkspace()
    api.get('/api/settings').then(r => { if (!cancelled) { setSettings(prev => ({ ...prev, ...(r.data.settings || {}) })); setSettingsLoaded(true) } }).catch(err => console.warn('Settings load failed:', err.message))
    const refreshId = window.setInterval(loadWorkspace, 30000)
    const onExpired = () => { setIsAuthenticated(false); setCurrentUser(null); setAuthMode('login'); setAuthError('Your session expired. Please sign in again.') }
    window.addEventListener('crimevision:session-expired', onExpired)
    return () => { cancelled = true; window.clearInterval(refreshId); window.removeEventListener('crimevision:session-expired', onExpired) }
  }, [isAuthenticated, currentUser?.role])
  // Poll alerts every 5 seconds when Auto Refresh is enabled.
  // This updates React state only; it does not reload the page.
  useEffect(() => {
    if (!isAuthenticated || !settingsLoaded || !settings.autoRefresh || !localStorage.getItem('crimevision_token')) return

    let cancelled = false
    let inFlight = false

    const refreshAlerts = async () => {
      if (cancelled || inFlight || document.visibilityState === 'hidden') return
      inFlight = true
      try {
        await fetchLatestAlerts()
      } catch (error) {
        if (!cancelled) {
          console.warn('Automatic alert refresh failed:', error.response?.data?.detail || error.message)
        }
      } finally {
        inFlight = false
      }
    }

    refreshAlerts()
    const timerId = window.setInterval(refreshAlerts, 5000)

    return () => {
      cancelled = true
      window.clearInterval(timerId)
    }
  }, [isAuthenticated, settingsLoaded, settings.autoRefresh])

  useEffect(() => {
    if (!isAuthenticated || !settingsLoaded || !localStorage.getItem('crimevision_token')) return
    api.put('/api/settings', settings).catch(error => console.error('Settings save failed:', error.response?.data?.detail || error.message))
  }, [settings, isAuthenticated, settingsLoaded])

  const getAccounts = () => { try { return JSON.parse(localStorage.getItem('crimevision-accounts') || '[]') } catch { return [] } }

  const completeLogin = (account) => {
    const user = { ...account }
    delete user.password
    sessionStorage.setItem('crimevision-session', 'active')
    sessionStorage.setItem('crimevision-user', JSON.stringify(user))
    setCurrentUser(user)
    setIsAuthenticated(true)
    setAuthError('')
    setAuthNotice('')
    setActive('Dashboard')
  }

const handleLogin = async (e) => {
  e.preventDefault()

  const form = new FormData(e.currentTarget)
  const identifier = String(form.get('identifier') || '').trim()
  const password = String(form.get('password') || '')

  try {
    setAuthError('')

    const response = await api.post('/api/auth/login', {
      username: identifier,
      password
    })

    const { access_token, user } = response.data

    localStorage.setItem('crimevision_token', access_token)

    completeLogin({
      ...user,
      fullName: user.full_name,
      employeeId: user.officer_id,
      email: user.username
    })

  } catch (error) {
    localStorage.removeItem('crimevision_token')
    setAuthError(
      error.response?.data?.detail || 'Login failed. Please check your credentials.'
    )
  }
}
  const handleCreateAccount = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const username = String(form.get('username') || '').trim()
    const password = String(form.get('password') || '')
    const confirmPassword = String(form.get('confirmPassword') || '')
    const fullName = String(form.get('fullName') || username).trim()
    const zone = String(form.get('assignedZone') || '').trim()
    if (username.length < 3) { setAuthError('Username must contain at least 3 characters.'); return }
    if (password.length < 12) { setAuthError('Backend officer passwords must contain at least 12 characters.'); return }
    if (password !== confirmPassword) { setAuthError('Passwords do not match.'); return }
    if (!zone) { setAuthError('Select an assigned zone.'); return }
    try {
      await api.post('/api/auth/officers', { username, password, full_name: fullName, zone })
      setAuthMode('login'); setAuthError(''); setAuthNotice('Officer account created. Sign in with your username and password.')
    } catch (error) { setAuthError(error.response?.data?.detail || 'Account creation failed. Admin access is required.') }
  }

  const handleForgotRequest = (e) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') || '').trim().toLowerCase()
    const account = getAccounts().find(a => a.email.toLowerCase() === email)
    if (!account) { setAuthError('No account was found with this email address.'); return }
    setAuthError('')
    setAuthNotice('Password reset requires an email service. Connect the backend to send a secure verification code.')
  }

  const saveProfile = (e) => {
    e.preventDefault()
    const updated = { ...currentUser, ...profileDraft }
    const accounts = getAccounts().map(a => a.email === currentUser.email ? { ...a, ...profileDraft } : a)
    localStorage.setItem('crimevision-accounts', JSON.stringify(accounts))
    const safeUser = { ...updated }; delete safeUser.password
    sessionStorage.setItem('crimevision-user', JSON.stringify(safeUser))
    setCurrentUser(safeUser)
    setModal('')
    notify('Officer profile updated successfully')
  }

  const signOut = () => {
    localStorage.removeItem('crimevision_token')
    sessionStorage.removeItem('crimevision-session')
    sessionStorage.removeItem('crimevision-user')
    setIsAuthenticated(false)
    setCurrentUser(null)
    setProfileOpen(false)
    setModal('')
    setAuthMode('welcome')
    setAuthStep(1)
  }

  const openPage = (name) => {
    setActive(name)
    setSearch('')
    setMenuOpen(false)
    setModal('')
  }

  const notify = (message) => {
    setToast(message)
    setTimeout(() => setToast(''), 2500)
  }

  const filtered = (items) => {
    const query = search.toLowerCase()

    if (!query) return items

    return items.filter(item =>
      Object.values(item).some(value =>
        String(value).toLowerCase().includes(query)
      )
    )
  }

  const openAlertReview = (alert, mode = 'review') => {
    setDetailsEditing(false)
    setSelectedItem(alert)
    setAlertDraft({ ...alert, crimeLevel: alert.crimeLevel || 'Low', description: alert.description || '' })
    setAlertModalMode(mode)
    setModal('alert-review')
  }

  const submitAlertReview = async (e) => {
    e.preventDefault()
    if (!selectedItem || !alertDraft) return
    try {
      const alertId = Number(String(selectedItem.id).replace('ALT-', ''))
      if (alertId) await api.patch(`/api/alerts/${alertId}/status`, { status: 'acknowledged' })
    } catch (error) { notify(error.response?.data?.detail || 'Alert acknowledgement failed'); return }

    setAlerts(prev => {
      const next = prev.map(item =>
        item.id === selectedItem.id
          ? {
              ...item,
              ...alertDraft,
              crimeLevel: alertDraft.crimeLevel,
              description: alertDraft.description.trim(),
              status: 'Acknowledged'
            }
          : item
      )
      localStorage.setItem('crimevision-alerts', JSON.stringify(next))
      return next
    })

    setModal('')
    setSelectedItem(null)
    setAlertDraft(null)
    setDetailsEditing(false)
    notify(alertModalMode === 'edit' ? 'Officer review updated successfully' : 'Alert acknowledged successfully')
  }

  const refreshWorkerCameraStatus = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8001/camera/status')
      if (!response.ok) throw new Error(`Camera status request failed (${response.status})`)
      const data = await response.json()
      const isOnline = data.status === 'online' && data.enabled === true

      setWorkerCameraStatus(data.status || 'offline')
      setWorkerCameraEnabled(Boolean(data.enabled))
      setWorkerCameraError('')
      setCameras(prev => prev.map(camera => camera.id === 'CAM-01'
        ? { ...camera, name: 'Laptop Webcam', status: isOnline ? 'Online' : 'Offline' }
        : camera
      ))
      setSelectedItem(prev => prev?.id === 'CAM-01'
        ? { ...prev, name: 'Laptop Webcam', status: isOnline ? 'Online' : 'Offline' }
        : prev
      )
    } catch (error) {
      setWorkerCameraError('Camera worker is not reachable on port 8001')
      setWorkerCameraStatus('offline')
      setWorkerCameraEnabled(false)
      setCameras(prev => prev.map(camera => camera.id === 'CAM-01' ? { ...camera, status: 'Offline' } : camera))
      setSelectedItem(prev => prev?.id === 'CAM-01' ? { ...prev, status: 'Offline' } : prev)
    }
  }

  useEffect(() => {
    refreshWorkerCameraStatus()
    const statusTimer = window.setInterval(refreshWorkerCameraStatus, 2000)
    return () => window.clearInterval(statusTimer)
  }, [])

  const toggleCamera = async (id) => {
    if (id !== 'CAM-01') {
      notify('Only CAM-01 (Laptop Webcam) is connected to the live worker. Other camera cards remain demo-only.')
      return
    }

    const endpoint = workerCameraEnabled ? '/camera/stop' : '/camera/start'
    try {
      const response = await fetch(`http://127.0.0.1:8001${endpoint}`, { method: 'POST' })
      if (!response.ok) throw new Error(`Camera control request failed (${response.status})`)
      await refreshWorkerCameraStatus()
      notify(workerCameraEnabled ? 'Laptop Webcam stop requested' : 'Laptop Webcam start requested')
    } catch (error) {
      setWorkerCameraError('Could not control the camera worker. Check that face_test.py is running.')
      notify('Camera control failed. Check that the camera worker is running.')
    }
  }

  const openCamera = (camera) => {
    const panelWidth = Math.min(650, window.innerWidth - 32)
    const panelHeight = Math.min(620, window.innerHeight - 32)
    setSelectedItem(camera)
    setCameraTab('live')
    setCameraPlaying(true)
    setCameraPosition({
      x: Math.max(12, (window.innerWidth - panelWidth) / 2),
      y: Math.max(12, (window.innerHeight - panelHeight) / 2)
    })
    setDragOrigin(null)
    setModal('camera')
  }

  const startCameraDrag = (e) => {
    if (e.target.closest('button')) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragOrigin({ x: e.clientX - cameraPosition.x, y: e.clientY - cameraPosition.y })
  }
  const moveCameraDrag = (e) => {
    if (!dragOrigin) return
    const panel = document.querySelector('.camera-viewer-modal')
    const width = panel?.offsetWidth || Math.min(650, window.innerWidth - 32)
    const height = panel?.offsetHeight || Math.min(620, window.innerHeight - 32)
    const x = e.clientX - dragOrigin.x
    const y = e.clientY - dragOrigin.y
    setCameraPosition({
      x: Math.min(Math.max(8, x), Math.max(8, window.innerWidth - width - 8)),
      y: Math.min(Math.max(8, y), Math.max(8, window.innerHeight - height - 8))
    })
  }
  const stopCameraDrag = () => setDragOrigin(null)

  const addCamera = async (e) => {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const name = String(f.get('cameraName') || '').trim();
    try {
      const response = await api.post('/api/cameras', { camera_name: name, zone: String(f.get('zone') || '').trim(), location: String(f.get('location') || '').trim() });
      const c = response.data.camera;
      setCameras(prev => [...prev, { id: `CAM-${String(c.camera_id).padStart(2,'0')}`, backendId: c.camera_id, name: c.camera_name, zone: c.zone || '', status: 'Offline', location: c.location || '', streamUrl: '' }]);
      setModal(''); notify('Camera saved to database');
    } catch (error) { notify(error.response?.data?.detail || 'Camera could not be saved'); }
  }

  const addZone = async (e) => {
    e.preventDefault(); const f = new FormData(e.currentTarget); const name = String(f.get('zoneName') || '').trim();
    if (!name || zones.some(z => z.name.toLowerCase() === name.toLowerCase())) { notify('Enter a unique zone name'); return }
    try {
      const response = await api.post('/api/zones', { name, location: String(f.get('zoneLocation') || '').trim(), city: String(f.get('city') || '').trim(), state: String(f.get('state') || '').trim(), pincode: String(f.get('pincode') || '').trim(), country: String(f.get('country') || '').trim() });
      const z = response.data.zone;
      setZones(prev => [...prev, { ...z, id: `zone-${z.zone_id}` }]);
      setModal(''); notify('Zone saved to database');
    } catch (error) { notify(error.response?.data?.detail || 'Zone could not be saved'); }
  }

  const zoneCameraCount = (zoneName) => cameras.filter(c => c.zone === zoneName).length
  const zoneOnlineCount = (zoneName) => cameras.filter(c => c.zone === zoneName && c.status === 'Online').length

  const updateVerification = async (id, status) => {
  try {
    const alertId = Number(String(id).replace('ALT-', ''))

    const outcomeMap = {
      Verified: 'confirmed',
      Rejected: 'false_match',
    }

    const outcome = outcomeMap[status]

    if (!alertId || !outcome) {
      notify('Invalid alert ID or verification status')
      return
    }

    await api.post(`/api/alerts/${alertId}/verify`, {
      result: outcome,
    })

    setVerifications(prev =>
      prev.map(item =>
        item.id === id ? { ...item, status } : item
      )
    )

    notify('Verification saved successfully')
  } catch (error) {
    console.error('Verification API Error:', error)
    notify(error.response?.data?.detail || 'Verification failed')
  }
} 

  const emptyIdentityDraft = () => ({
    name: '', age: '', bloodGroup: '', category: 'Watchlist',
    description: '', criminalHistory: [], crimeEvents: [], photos: {}, marksPhotos: [],
    assignedOfficer: '', assignedOfficerId: '', status: 'Under Review',
  registeredBy: '', consentGiven: false, backendCriminalId: null
  })

  const openIdentityForm = (person = null) => {
    setIdentityEditId(person?.id || null)
    setIdentityStep(0)
    setIdentityDraft(person ? {
      ...emptyIdentityDraft(), ...person,
      criminalHistory: person.criminalHistory || [],
      crimeEvents: person.crimeEvents || [], photos: person.photos || {}, marksPhotos: person.marksPhotos || (Array.isArray(person.photos?.marks) ? person.photos.marks : person.photos?.marks ? [person.photos.marks] : [])
    } : emptyIdentityDraft())
    setModal('identity')
  }

  const readIdentityPhoto = (key, file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { notify('Please select an image file'); return }
    if (file.size > 5 * 1024 * 1024) { notify('Each photo must be 5 MB or smaller'); return }
    const reader = new FileReader()
    reader.onload = () => setIdentityDraft(d => key === 'marks' ? ({ ...d, marksPhotos: [...(d.marksPhotos || []), reader.result] }) : ({ ...d, photos: { ...d.photos, [key]: reader.result } }))
    reader.readAsDataURL(file)
  }

  
const saveIdentity = async (e) => {
  e.preventDefault()

  if (!identityDraft?.name?.trim()) {
    notify('Full name is required')
    return
  }

  if (!identityDraft.consentGiven) {
    notify('Explicit consent is required')
    return
  }

  // New criminal registrations require all three reference views.
  // Keep edit mode unchanged so existing records can still be updated.
  if (!identityEditId) {
    const requiredPhotoTypes = ['front', 'left', 'right']
    const missingPhotoTypes = requiredPhotoTypes.filter(
      photoType => !identityDraft.photos?.[photoType]
    )
    if (missingPhotoTypes.length > 0) {
      notify(`Upload all 3 reference photos before registration. Missing: ${missingPhotoTypes.join(', ')}`)
      setIdentityStep(0)
      return
    }
  }

  try {
    let backendCriminalId = identityDraft.backendCriminalId || null

    // Create backend record only for new identities
    if (!identityEditId && !backendCriminalId) {
      const response = await api.post('/api/criminals', {
        full_name: identityDraft.name.trim(),
        consent_given: true, age: identityDraft.age ? Number(identityDraft.age) : null,
        blood_group: identityDraft.bloodGroup || null, category: identityDraft.category || null,
        description: identityDraft.description || null, assigned_officer_id: identityDraft.assignedOfficerId ? Number(identityDraft.assignedOfficerId) : null,
        metadata: { criminalHistory: identityDraft.criminalHistory || [], crimeEvents: identityDraft.crimeEvents || [], marksPhotos: identityDraft.marksPhotos || [] }
      })

      backendCriminalId = response.data.criminal_id
            setIdentityDraft(d => ({
        ...d,
        backendCriminalId
      }))
    }

    if (identityEditId && backendCriminalId) {
      await api.patch(`/api/criminals/${backendCriminalId}`, {
        full_name: identityDraft.name.trim(),
        is_active: String(identityDraft.status || '').toLowerCase() !== 'closed' && String(identityDraft.status || '').toLowerCase() !== 'inactive',
        age: identityDraft.age ? Number(identityDraft.age) : null, blood_group: identityDraft.bloodGroup || null,
        category: identityDraft.category || null, description: identityDraft.description || null,
        assigned_officer_id: identityDraft.assignedOfficerId ? Number(identityDraft.assignedOfficerId) : null,
        metadata: { criminalHistory: identityDraft.criminalHistory || [], crimeEvents: identityDraft.crimeEvents || [], marksPhotos: identityDraft.marksPhotos || [] }
      })
    }

    // Upload reference photos for a newly registered identity
    if (!identityEditId && backendCriminalId) {
      const photos = identityDraft.photos || {}

      for (const [photoType, dataUrl] of Object.entries(photos)) {
        if (!dataUrl) continue

        const blob = await fetch(dataUrl).then(res => res.blob())

        const formData = new FormData()
        formData.append('photo_type', photoType)
        formData.append('file', blob, `${photoType}.jpg`)

        await api.post(
        `/api/criminals/${backendCriminalId}/photos?photo_type=${encodeURIComponent(photoType)}`,
        formData
      )
      }
    }

    const record = {
      ...identityDraft,
      name: identityDraft.name.trim(),
      age: String(identityDraft.age || ''),
      backendCriminalId,
      added: identityEditId
        ? (identities.find(x => x.id === identityEditId)?.added || new Date().toLocaleDateString('en-GB'))
        : new Date().toLocaleDateString('en-GB'),
      status: identityDraft.status || 'Under Review',
      registeredBy: currentUser
        ? `${currentUser.fullName || currentUser.username} (${currentUser.employeeId || 'ID pending'})`
        : 'Authorized officer',
      registeredById: currentUser?.employeeId || currentUser?.username || 'N/A'
    }

    if (identityEditId) {
      setIdentities(prev => {
        const next = prev.map(x =>
          x.id === identityEditId ? { ...x, ...record } : x
        )
        localStorage.setItem('crimevision-identities', JSON.stringify(next))
        return next
      })
      notify('Identity record updated successfully')
    } else {
      const nextId = `ID-${String(
        Math.max(0, ...identities.map(x =>
          Number(String(x.id).split('-').pop()) || 0
        )) + 1
      ).padStart(3, '0')}`

      setIdentities(prev => {
        const next = [...prev, { ...record, id: nextId }]
        localStorage.setItem('crimevision-identities', JSON.stringify(next))
        return next
      })
      notify('Identity registered successfully')
    }

    setModal('')
    setIdentityDraft(null)
    setIdentityEditId(null)

  } catch (error) {
    console.error('Identity registration API error:', error)
    notify(error.response?.data?.detail || 'Identity registration failed')
  }
}


  const deleteIdentityPhoto = (key) => setIdentityDraft(d => {
    const photos = { ...d.photos }; delete photos[key]; return { ...d, photos }
  })

  const permanentlyRemoveIdentity = async (person) => {
    if (!window.confirm(`Permanently delete ${person.name}'s record? A copy will be moved to History first.`)) return
    if (person.backendCriminalId || /^\d+$/.test(String(person.id))) {
      try { await api.patch(`/api/criminals/${person.backendCriminalId || person.id}`, { is_active: false }) }
      catch (error) { notify(error.response?.data?.detail || 'Identity deactivation failed'); return }
    }
    const archived = { ...person, archivedAt: new Date().toLocaleString(), archivedBy: currentUser?.fullName || currentUser?.username || 'Authorized officer', archiveReason: 'Record closed / removed by officer' }
    setDeletedIdentities(prev => { const next = [archived, ...prev]; localStorage.setItem('crimevision-archived-identities', JSON.stringify(next)); return next })
    setIdentities(prev => { const next = prev.filter(x => x.id !== person.id); localStorage.setItem('crimevision-identities', JSON.stringify(next)); return next })
    setModal(''); setSelectedItem(null)
    notify('Record moved to History and removed from active identities')
  }

  const permanentlyDeleteHistoryAlert = (item) => {
    if (!window.confirm(`Permanently delete historical alert ${item.id} (${item.name})? This action cannot be undone.`)) return
    setAlerts(prev => {
      const next = prev.filter(alert => alert.id !== item.id)
      localStorage.setItem('crimevision-alerts', JSON.stringify(next))
      return next
    })
    notify('Historical alert permanently deleted')
  }

  const permanentlyDeleteArchivedIdentity = (person) => {
    if (!window.confirm(`Permanently delete ${person.name}'s archived identity record from History? This action cannot be undone and the record cannot be restored.`)) return
    setDeletedIdentities(prev => {
      const next = prev.filter(item => !(item.id === person.id && item.archivedAt === person.archivedAt))
      localStorage.setItem('crimevision-archived-identities', JSON.stringify(next))
      return next
    })
    if (selectedItem?.id === person.id) { setSelectedItem(null); setModal('') }
    notify('Archived identity record permanently deleted from History')
  }

  const restoreArchivedIdentity = async (person) => {
    if (!window.confirm(`Restore ${person.name}'s record to the active Identity Registry?`)) return
    if (person.backendCriminalId || /^\d+$/.test(String(person.id))) {
      try { await api.patch(`/api/criminals/${person.backendCriminalId || person.id}`, { is_active: true }) }
      catch (error) { notify(error.response?.data?.detail || 'Identity restore failed'); return }
    }
    const restored = { ...person, status: person.status === 'Closed' ? 'Under Review' : (person.status || 'Under Review'), restoredAt: new Date().toLocaleString() }
    delete restored.archivedAt; delete restored.archivedBy; delete restored.archiveReason
    setIdentities(prev => { const next = [restored, ...prev.filter(x => x.id !== person.id)]; localStorage.setItem('crimevision-identities', JSON.stringify(next)); return next })
    setDeletedIdentities(prev => { const next = prev.filter(x => !(x.id === person.id)); localStorage.setItem('crimevision-archived-identities', JSON.stringify(next)); return next })
    setModal(''); setSelectedItem(null); notify('Identity record restored to registry')
  }

  const updateIdentityStatus = async (person, status) => {
    if (person.backendCriminalId || /^\d+$/.test(String(person.id))) {
      try { await api.patch(`/api/criminals/${person.backendCriminalId || person.id}`, { is_active: status !== 'Closed' && status !== 'Inactive' }) }
      catch (error) { notify(error.response?.data?.detail || 'Identity status update failed'); return }
    }
    if (status === 'Closed') {
      const archived = { ...person, status: 'Closed', archivedAt: new Date().toLocaleString(), archivedBy: currentUser?.fullName || currentUser?.username || 'Authorized officer', archiveReason: 'Case closed' }
      setDeletedIdentities(prev => { const next = [archived, ...prev.filter(x => x.id !== person.id)]; localStorage.setItem('crimevision-archived-identities', JSON.stringify(next)); return next })
      setIdentities(prev => { const next = prev.filter(x => x.id !== person.id); localStorage.setItem('crimevision-identities', JSON.stringify(next)); return next })
      setModal(''); setSelectedItem(null); notify('Case closed and moved to History')
      return
    }
    setIdentities(prev => { const next = prev.map(x => x.id === person.id ? { ...x, status } : x); localStorage.setItem('crimevision-identities', JSON.stringify(next)); return next })
    setSelectedItem({ ...person, status }); notify(`Status changed to ${status}`)
  }

  const addCrimeType = (value) => {
    const clean = value.trim()
    if (!clean) return
    setIdentityDraft(d => ({ ...d, criminalHistory: [...new Set([...(d.criminalHistory || []), clean])] }))
  }

  const updateCrimeEvent = (index, key, value) => setIdentityDraft(d => ({ ...d, crimeEvents: d.crimeEvents.map((event, i) => i === index ? { ...event, [key]: value } : event) }))

  const openPhotoViewer = (src, title) => {
    setPhotoViewer({ src, title })
    setPhotoViewerPosition({ x: Math.max(12, (window.innerWidth - 520) / 2), y: Math.max(12, (window.innerHeight - 420) / 2) })
  }

  const emptyOfficerDraft = () => ({
    name: '', photo: '', phone: '', email: '', age: '', bloodGroup: '',
    role: 'Officer', zone: 'Zone A', username: '', password: '', confirmPassword: '',
    resetContact: currentUser?.email || '', resetPhone: currentUser?.phone || '',
    access: { dashboard: true, alerts: true, cameras: false, identities: false, officers: false, verification: true, history: true, auditLogs: false, settings: false },
    status: 'On Duty'
  })

  const openOfficerForm = (officer = null) => {
    setOfficerEditId(officer?.id || null)
    setOfficerDraft(officer ? { ...emptyOfficerDraft(), ...officer, access: { ...emptyOfficerDraft().access, ...(officer.access || {}) }, confirmPassword: officer.password || '' } : emptyOfficerDraft())
    setOfficerStep(0); setShowOfficerPassword(false); setShowOfficerConfirmPassword(false); setOfficerResetMode(false); setModal('officer')
  }

  const updateOfficerDraft = (key, value) => setOfficerDraft(d => ({ ...d, [key]: value }))

  const readOfficerPhoto = file => {
    if (!file) return
    if (!file.type.startsWith('image/')) { notify('Please select an image file'); return }
    if (file.size > 5 * 1024 * 1024) { notify('Photo must be 5 MB or smaller'); return }
    const reader = new FileReader(); reader.onload = () => updateOfficerDraft('photo', reader.result); reader.readAsDataURL(file)
  }

  const suggestOfficerPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*'
    const bytes = new Uint32Array(14); crypto.getRandomValues(bytes)
    const value = Array.from(bytes, n => chars[n % chars.length]).join('')
    setOfficerDraft(d => ({ ...d, password: value, confirmPassword: value })); setShowOfficerPassword(true); setShowOfficerConfirmPassword(true)
  }

  const saveOfficer = async e => {
    e.preventDefault()
    if (!officerDraft?.name?.trim()) { notify('Officer name is required'); setOfficerStep(1); return }
    if (!/^\S+@\S+\.\S+$/.test(officerDraft.email || '')) { notify('Enter a valid officer email'); setOfficerStep(1); return }
    if (!officerDraft.phone?.trim()) { notify('Phone number is required'); setOfficerStep(1); return }
    if (!officerDraft.username?.trim()) { notify('Mobile app user ID is required'); setOfficerStep(2); return }
    if ((!officerEditId || officerDraft.password) && (officerDraft.password || '').length < 12) { notify('Password must contain at least 12 characters'); setOfficerStep(2); return }
    if (officerDraft.password !== officerDraft.confirmPassword) { notify('Passwords do not match'); setOfficerStep(2); return }
    const duplicate = officers.some(o => o.id !== officerEditId && (o.email?.toLowerCase() === officerDraft.email.toLowerCase() || o.username?.toLowerCase() === officerDraft.username.toLowerCase()))
    if (duplicate) { notify('This email or app user ID is already registered'); setOfficerStep(1); return }
    const record = { ...officerDraft, name: officerDraft.name.trim(), username: officerDraft.username.trim(), role: officerDraft.role || 'officer', zone: officerDraft.zone || 'Unassigned' }
    try {
      if (officerEditId) {
        const existing = officers.find(o => o.id === officerEditId)
        await api.patch(`/api/officers/${existing?.backendId || Number(String(officerEditId).replace('OFF-',''))}`, { full_name: record.name, zone: record.zone, is_active: record.status !== 'Inactive', email: record.email || null, phone: record.phone || null, designation: record.role || null, employee_id: record.employeeId || null, age: record.age ? Number(record.age) : null, blood_group: record.bloodGroup || null, batch_no: record.batchNo || null, ...(record.password ? { password: record.password } : {}) })
        setOfficers(prev => prev.map(o => o.id === officerEditId ? { ...o, ...record } : o))
      } else {
        await api.post('/api/auth/officers', { full_name: record.name, username: record.username, password: record.password, zone: record.zone, email: record.email || null, phone: record.phone || null, designation: record.role || null, employee_id: record.employeeId || null, age: record.age ? Number(record.age) : null, blood_group: record.bloodGroup || null, batch_no: record.batchNo || null })
        const response = await api.get('/api/officers')
        setOfficers((response.data.officers || []).map(o => ({ id: `OFF-${String(o.officer_id).padStart(3,'0')}`, backendId: o.officer_id, name: o.full_name, username: o.username, role: o.designation || o.role, email: o.email || '', phone: o.phone || '', employeeId: o.employee_id || '', age: o.age || '', bloodGroup: o.blood_group || '', batchNo: o.batch_no || '', zone: o.zone || 'Unassigned', status: o.is_active ? 'On Duty' : 'Inactive' })))
      }
      notify(officerEditId ? 'Officer updated in database' : 'Officer created in database')
    } catch (error) { notify(error.response?.data?.detail || 'Officer save failed'); return }
    setModal(''); setOfficerDraft(null); setOfficerEditId(null)
  }

  const permanentlyDeleteOfficer = async officer => {
    if (!window.confirm(`Deactivate ${officer.name}'s officer account? Historical records will be retained.`)) return
    try {
      await api.patch(`/api/officers/${officer.backendId || Number(String(officer.id).replace('OFF-',''))}`, { is_active: false })
      setOfficers(prev => prev.map(o => o.id === officer.id ? { ...o, status: 'Inactive' } : o))
      setModal(''); setSelectedOfficer(null); notify('Officer account deactivated; history retained')
    } catch (error) { notify(error.response?.data?.detail || 'Officer deactivation failed') }
  }

  const permanentlyDeleteArchivedOfficer = officer => {
    if (!window.confirm(`Permanently delete ${officer.name}'s archived profile? This cannot be undone.`)) return
    setArchivedOfficers(prev => { const next = prev.filter(o => !(o.id === officer.id && o.archivedAt === officer.archivedAt)); localStorage.setItem('crimevision-archived-officers', JSON.stringify(next)); return next })
    notify('Officer permanently deleted from History')
  }

  const restoreArchivedOfficer = officer => {
    if (!window.confirm(`Restore ${officer.name} to Officer Management?`)) return
    const restored = { ...officer }; delete restored.archivedAt; delete restored.archivedBy; delete restored.archiveReason
    setOfficers(prev => { const next = [restored, ...prev.filter(o => o.id !== officer.id)]; localStorage.setItem('crimevision-officers', JSON.stringify(next)); return next })
    setArchivedOfficers(prev => { const next = prev.filter(o => !(o.id === officer.id && o.archivedAt === officer.archivedAt)); localStorage.setItem('crimevision-archived-officers', JSON.stringify(next)); return next })
    notify('Officer restored successfully')
  }

  const handleAdd = (e) => {
    e.preventDefault()

    const form = new FormData(e.target)
    const name = form.get('name')

    if (modal === 'camera-add') { addCamera(e); return }
    if (modal === 'zone-add') { addZone(e); return }
    if (!name) return

    if (modal === 'identity') {
      setIdentities(prev => [
        ...prev,
        {
          id: `ID-${String(prev.length + 1).padStart(3, '0')}`,
          name,
          category: form.get('category'),
          added: new Date().toLocaleDateString('en-GB'),
          status: 'Active'
        }
      ])
    }


    setModal('')
    notify('Record added successfully')
  }

  const quickLinks = [
    { name: 'Live Alerts', desc: 'View & manage real-time alerts', icon: Bell },
    { name: 'Live Cameras', desc: 'Monitor camera feeds', icon: Video },
    { name: 'History', desc: 'View past alerts & actions', icon: Clock },
    { name: 'Verifications', desc: 'Check & update results', icon: ShieldCheck }
  ]

  const activities = initialActivities

  if (!isAuthenticated) {
    return (
      <div className="auth-screen">\n        {languageControl}
        <div className="auth-card">
          <div className="auth-brand-mark"><Eye size={28}/></div>
          <p className="auth-eyebrow">TEAM METAMORPH · SECURE ACCESS</p>
          <h1>CrimeVision <span>2.0</span></h1>
          <p className="auth-subtitle">AI-based Face Recognition & Candidate Alert System</p>
          {authMode === 'welcome' && <div className="auth-actions"><button className="auth-primary" onClick={() => {setAuthMode('login');setAuthError('')}}>Login via Existing Account</button><button className="auth-secondary" onClick={() => {setAuthError('Self-registration is disabled. Ask an administrator to create your officer account.');setAuthNotice('')}}>Request an Account</button></div>}
          {authMode === 'login' && <form className="auth-form" onSubmit={handleLogin}><h2>Welcome back</h2><p>Sign in to continue to your control room.</p><label>Username</label><input name="identifier" autoComplete="username" placeholder="Enter your registered username" required/><label>Password</label><input name="password" type="password" autoComplete="current-password" placeholder="Enter password" required/><button className="auth-primary" type="submit">Login</button><button className="auth-text-button" type="button" onClick={() => {setAuthMode('forgot');setAuthError('');setAuthNotice('')}}>Forgot Password?</button><button className="auth-text-button" type="button" onClick={() => {setAuthError('Self-registration is disabled. Ask an administrator to create your officer account.');setAuthNotice('')}}>Request an Account</button></form>}
          {authMode === 'create' && <form className="auth-form" onSubmit={handleCreateAccount}>
            <h2>{authStep === 1 ? 'Create your account' : authStep === 2 ? 'Set your password' : 'Officer details'}</h2>
            <p>Step {authStep} of 3 · {authStep === 1 ? 'Account information' : authStep === 2 ? 'Secure your account' : 'Complete your officer profile'}</p>
            {authStep === 1 && <>
              <label>Username</label><input name="username" minLength={3} placeholder="Choose a username" required />
              <label>Email Address</label><input name="email" type="email" placeholder="name@example.com" required />
              <button className="auth-primary" type="button" onClick={() => { const f=document.querySelector('.auth-form'); const u=f?.querySelector('[name=username]'); const em=f?.querySelector('[name=email]'); if(!u?.reportValidity() || !em?.reportValidity()) return; const exists=getAccounts().some(a=>a.username.toLowerCase()===u.value.trim().toLowerCase() || a.email.toLowerCase()===em.value.trim().toLowerCase()); if(exists){setAuthError('This username or email is already registered.');return;} setAuthDraft(d=>({...d,username:u.value.trim(),email:em.value.trim()}));setAuthError('');setAuthStep(2) }}>Next</button>
            </>}
            {authStep === 2 && <>
              <input type="hidden" name="username" value={authDraft.username}/><input type="hidden" name="email" value={authDraft.email}/>
              <label>Password</label><input name="password" type="password" minLength={8} placeholder="At least 8 characters" required />
              <label>Confirm Your Password</label><input name="confirmPassword" type="password" minLength={8} placeholder="Re-enter password" required />
              <button className="auth-primary" type="button" onClick={() => {const f=document.querySelector('.auth-form');const pw=f?.querySelector('[name=password]');const cp=f?.querySelector('[name=confirmPassword]');if(!pw?.reportValidity() || !cp?.reportValidity())return;if(pw.value!==cp.value){setAuthError('Passwords do not match.');return;}setAuthDraft(d=>({...d,password:pw.value,confirmPassword:cp.value}));setAuthError('');setAuthStep(3)}}>Next</button>
              <button className="auth-text-button" type="button" onClick={() => {setAuthStep(1);setAuthError('')}}>Back</button>
            </>}
            {authStep === 3 && <>
              <input type="hidden" name="username" value={authDraft.username}/><input type="hidden" name="email" value={authDraft.email}/><input type="hidden" name="password" value={authDraft.password}/><input type="hidden" name="confirmPassword" value={authDraft.confirmPassword}/>
              <label>Full Name</label><input name="fullName" placeholder="Officer full name" required />
              <div className="auth-field-row"><div><label>Age</label><input name="age" type="number" min="18" max="100" placeholder="Age" /></div><div><label>Blood Group</label><select name="bloodGroup"><option value="">Select</option>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(v=><option key={v}>{v}</option>)}</select></div></div>
              <label>Batch Number</label><input name="batchNo" placeholder="e.g. 2024-BATCH-01" />
              <label>Assigned Zone</label><select name="assignedZone"><option value="">Select assigned zone</option>{initialZones.map(z=><option key={z.id}>{z.name}</option>)}</select>
              <label>Designation</label><input name="designation" defaultValue="Control Room Officer" />
              <label>Employee ID</label><input name="employeeId" placeholder="Employee / badge ID" />
              <label>Phone Number</label><input name="phone" type="tel" placeholder="Contact number" />
              <button className="auth-primary" type="submit">Create Account</button>
              <button className="auth-text-button" type="button" onClick={() => {setAuthStep(2);setAuthError('')}}>Back</button>
            </>}
          </form>}
          {authMode === 'forgot' && <form className="auth-form" onSubmit={handleForgotRequest}><h2>Reset password</h2><p>Enter the email address linked to your account.</p><label>Email Address</label><input name="email" type="email" placeholder="name@example.com" required/><button className="auth-primary" type="submit">Continue</button><button className="auth-text-button" type="button" onClick={() => {setAuthMode('login');setAuthError('');setAuthNotice('')}}>Back to Login</button></form>}
          {authError && <div className="auth-error">{authError}</div>}{authNotice && <div className="auth-notice">{authNotice}</div>}
          {authMode !== 'welcome' && <button className="auth-back" onClick={() => {setAuthMode('welcome');setAuthError('');setAuthNotice('')}}>← Back to options</button>}
          <small className="auth-footnote">Authorized personnel only · Prototype authentication</small>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">\n      {languageControl}

      {/* SIDEBAR */}

      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>

        <div className="brand">

          <div className="brand-logo">
            <Eye size={29} />
          </div>

          <div>
            <h2>CrimeVision</h2>
            <p>Team MetaMorph</p>
          </div>

          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>

        </div>

        <div className="nav-menu">

          {navigation.map(({ name, icon: Icon, arrow }) => (

            <button
              key={name}
              className={`nav-item ${active === name ? 'active' : ''}`}
              onClick={() => openPage(name)}
            >

              <Icon size={21} />

              <span>{name}</span>

              {arrow && (
                <ChevronRight className="nav-arrow" size={17} />
              )}

            </button>

          ))}

        </div>

        <div className="sidebar-bottom">

          <div className="control-card">

            <div className="control-icon">
              <ShieldCheck size={27} />
            </div>

            <div>
              <h4>Police Control Room</h4>

              <p>
                <span className="online-dot" />
                System Online
              </p>
            </div>

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </button>

          <div className="page-heading">
            <h1>{active}</h1>
            <p>Control · Monitor · Verify</p>
          </div>

          <div className="top-actions">

            <div className="global-search">

              <Search size={18} />

              <input
                placeholder="Search Case ID, Name, Camera, Zone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <span>Ctrl + K</span>

            </div>

            <button
              className="notification-btn"
              onClick={() => openPage('Live Alerts')}
            >
              <Bell size={22} />
              <i />
            </button>

            <button className="admin-profile" onClick={() => { setProfileDraft({ ...currentUser }); setProfileOpen(v => !v) }}>

              <div className="admin-avatar">
                <UserRound size={23} />
              </div>

              <div>
                <strong>{currentUser?.username || 'Officer'}</strong>
                <span>{currentUser?.designation || 'Control Room'}</span>
              </div>

              <ChevronRight size={16} />

            </button>
            {profileOpen && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-heading"><strong>{currentUser?.fullName || currentUser?.username}</strong><small>{currentUser?.email}</small></div>
                <div className="profile-quick-details">
                  <div><span>Age</span><strong>{currentUser?.age || '—'}</strong></div>
                  <div><span>Blood Group</span><strong>{currentUser?.bloodGroup || '—'}</strong></div>
                  <div><span>Batch No.</span><strong>{currentUser?.batchNo || '—'}</strong></div>
                  <div><span>Assigned Zone</span><strong>{currentUser?.assignedZone || 'Not assigned'}</strong></div>
                  <div><span>Employee ID</span><strong>{currentUser?.employeeId || '—'}</strong></div>
                </div>
                <button onClick={() => { setProfileDraft({ ...currentUser }); setModal('officer-profile'); setProfileOpen(false) }}><UserRound size={16}/> View / Edit Officer Profile</button>
                <button className="profile-logout" onClick={signOut}><Power size={16}/> Sign Out</button>
              </div>
            )}
          </div>

        </header>

        <section className="dashboard" key={active}>

          {/* DASHBOARD */}

          {active === 'Dashboard' && (

            <div className="page-enter">

              <div className="hero-banner">

                <div>
                  <h2>CrimeVision</h2>

                  <p>
                    AI-based Face Recognition & Candidate Alert System
                  </p>
                </div>

                <div className="hero-decoration">
                  <ShieldCheck size={70} />
                </div>

              </div>

              <section className="stats-grid">

                <StatCard
                  icon={Bell}
                  title="Active Alerts"
                  value={alerts.filter(a => a.status === 'Pending').length}
                  badge="Live"
                  type="live"
                />

                <StatCard
                  icon={CheckCircle2}
                  title="Verified Today"
                  value={verifications.filter(v => v.status === 'Verified').length}
                />

                <StatCard
                  icon={Video}
                  title="Total Cameras"
                  value={cameras.length}
                  badge={`${cameras.filter(c => c.status === 'Online').length} Online`}
                  type="online"
                />

                <StatCard
                  icon={Users}
                  title="Assigned Officers"
                  value={officers.length}
                />

              </section>

              <section className="quick-section">

                <div className="section-heading">

                  <h2>Quick Access</h2>

                  <button onClick={() => openPage('Settings')}>
                    <Grid2X2 size={18} />
                    Customize
                  </button>

                </div>

                <div className="quick-grid">

                  {quickLinks.map(({ name, desc, icon: Icon }) => (

                    <button
                      className="quick-card"
                      key={name}
                      onClick={() =>
                        openPage(
                          name === 'Live Cameras'
                            ? 'Cameras'
                            : name === 'Verifications'
                              ? 'Verification'
                              : name
                        )
                      }
                    >

                      <div className="quick-icon">
                        <Icon size={29} />
                      </div>

                      <div className="quick-info">
                        <h3>{name}</h3>
                        <p>{desc}</p>
                      </div>

                      <ArrowUpRight size={19} className="quick-arrow" />

                    </button>

                  ))}

                </div>

              </section>

              <section className="bottom-grid">

                <div className="panel zone-panel">

                  <div className="panel-heading">

                    <h2>
                      <Map size={24} />
                      Zone Overview
                    </h2>

                    <select
                      value={period}
                      onChange={e => setPeriod(e.target.value)}
                    >
                      <option>Last 24 Hours</option>
                      <option>Last 7 Days</option>
                      <option>Last 30 Days</option>
                    </select>

                  </div>

                  <div className="zone-content">
                    <div className="map-area dashboard-map" onClick={() => setModal('map-explore')} role="button" tabIndex={0} title="Explore country, state, city and zones">
                      <div className="map-lines" />
                      {zones.slice(0, 4).map((zone, i) => (
                        <button type="button" className={`map-pin pin-${['a','b','c','d'][i % 4]} ${zoneOnlineCount(zone.name) === 0 ? 'offline-pin' : ''}`} key={zone.id} onClick={e => { e.stopPropagation(); setSelectedZone(zone.name); setActive('Cameras') }}>
                          <MapPin size={22} fill="currentColor" /><span>{zone.name}</span>
                        </button>
                      ))}
                      <div className="central-camera"><Video size={25} /></div>
                      <span className="map-explore-hint">Click map to explore locations</span>
                    </div>
                    <div className="zone-list">
                      {(showAllZones ? zones : zones.slice(0, 4)).map(zone => (
                        <button className="zone-item" key={zone.id} onClick={() => { setSelectedZone(zone.name); openPage('Cameras') }}>
                          <span className={`zone-dot ${zoneOnlineCount(zone.name) ? '' : 'offline'}`} />
                          <div><strong>{zone.name}</strong><p>{zoneCameraCount(zone.name)} {zoneCameraCount(zone.name) === 1 ? 'Camera' : 'Cameras'} · {zoneOnlineCount(zone.name)} Online</p></div>
                          <ChevronRight size={18} />
                        </button>
                      ))}
                      <button className="zone-more-button" onClick={() => setShowAllZones(v => !v)}><MoreHorizontal size={17} /> {showAllZones ? 'Show less' : 'View all zones'}</button>
                    </div>
                  </div>

                </div>

                <div className="panel activity-panel">

                  <div className="panel-heading">
                    <h2>
                      <Activity size={24} />
                      System Activity
                    </h2>
                  </div>

                  <div className="activity-list">

                    {activities.map(({ text, time, icon: Icon }, i) => (

                      <div className="activity-item" key={i}>

                        <div className={`activity-icon activity-${i}`}>
                          <Icon size={19} />
                        </div>

                        <p>{text}</p>
                        <span>{time}</span>

                      </div>

                    ))}

                  </div>

                </div>

              </section>

              <Footer />

            </div>

          )}

          {/* LIVE ALERTS */}

          {active === 'Live Alerts' && (

            <div className="page-enter">

              <PageHeader
                title="Live Alerts"
                desc="Monitor and manage real-time candidate alerts."
              />

              <div className="stats-grid compact-stats">

                <StatCard icon={Bell} title="Total Alerts" value={alerts.length} />
                <StatCard icon={CircleAlert} title="Pending" value={alerts.filter(a => a.status === 'Pending').length} />
                <StatCard icon={CheckCircle2} title="Acknowledged" value={alerts.filter(a => a.status === 'Acknowledged').length} />

              </div>

              <div className="panel table-panel">

                <div className="table-heading">
                  <h2>Alert Records</h2>

                  <button
                    className="outline-btn"
                    onClick={async () => {
                      try {
                        await fetchLatestAlerts()
                        notify('Alert list refreshed')
                      } catch (error) {
                        notify(error.response?.data?.detail || 'Could not refresh alerts')
                      }
                    }}
                  >
                    <RefreshCw size={16} /> Refresh
                  </button>
                </div>

                <DataTable
                  headers={['Alert ID', 'Candidate', 'Camera', 'Zone', 'Time', 'Severity', 'Status', 'Action', 'View']}
                >

                  {filtered(alerts).map(alert => (

                    <tr key={alert.id}>
                      <td>{alert.id}</td>
                      <td><strong>{alert.name}</strong></td>
                      <td>{alert.camera}</td>
                      <td>{alert.zone}</td>
                      <td>{alert.time}</td>
                      <td><Badge value={alert.severity} /></td>
                      <td><Badge value={alert.status} /></td>
                      <td>
                        {alert.status === 'Pending' ? (
                          <button className="small-primary" onClick={() => openAlertReview(alert, 'review')}>
                            Acknowledge
                          </button>
                        ) : (
                          <div className="alert-action-cell">
                            <span className="completed-label"><CircleCheck size={14} /> Completed</span>
                            <button
                              type="button"
                              className="alert-icon-action"
                              title="Edit officer review"
                              aria-label={`Edit ${alert.id} review`}
                              onClick={() => openAlertReview(alert, 'edit')}
                            >
                              <Pencil size={15} />
                            </button>
                          </div>
                        )}
                      </td>
                      <td>
                        {alert.status === 'Acknowledged' ? (
                          <button
                            type="button"
                            className="alert-icon-action view-action"
                            title="View alert details"
                            aria-label={`View ${alert.id} details`}
                            onClick={() => openAlertReview(alert, 'view')}
                          >
                            <Eye size={16} />
                          </button>
                        ) : <span className="muted-text">—</span>}
                      </td>
                    </tr>

                  ))}

                </DataTable>

              </div>

            </div>

          )}

          {/* CAMERAS */}

          {active === 'Cameras' && (
            <div className="page-enter">
              <PageHeader title="Camera Management" desc="Monitor, organize and review cameras across every zone." action={<div className="camera-header-actions"><button className="outline-btn" onClick={() => notify('QR scanner integration can be connected to a device camera.')}><QrCode size={16}/> Scan & Add</button><button className="primary-btn" onClick={() => setModal('camera-add')}><Plus size={17}/> Add New Camera</button><button className="outline-btn" onClick={() => setModal('zone-add')}><MapPin size={16}/> Add Zone</button></div>} />
              <div className="stats-grid compact-stats camera-summary-grid">
                <StatCard icon={Video} title="Total Cameras" value={cameras.length}/>
                <StatCard icon={CheckCircle2} title="Online" value={cameras.filter(c => c.status === 'Online').length}/>
                <StatCard icon={CircleAlert} title="Offline" value={cameras.filter(c => c.status === 'Offline').length}/>
                <StatCard icon={Map} title="Total Zones" value={zones.length}/>
              </div>
              <div className="camera-zone-list">
                {zones.map(zone => { const zoneCameras = filtered(cameras.filter(c => c.zone === zone.name)); return (
                  <section className="camera-zone-panel panel" key={zone.id}>
                    <button className="camera-zone-heading" onClick={() => setExpandedZones(prev => prev.includes(zone.name) ? prev.filter(n => n !== zone.name) : [...prev, zone.name])}>
                      <span className="camera-zone-heading-icon"><Video size={19}/></span><span className="camera-zone-heading-copy"><strong>{zone.name}</strong><small>{zone.location || 'Location not set'} · {zone.city || 'City not set'}</small></span><span className="camera-zone-counts">{zoneCameraCount(zone.name)} Cameras · {zoneOnlineCount(zone.name)} Online</span><ChevronRight className={expandedZones.includes(zone.name) ? 'rotate-chevron' : ''}/>
                    </button>
                    {expandedZones.includes(zone.name) && <div className="camera-zone-devices">
                      {zoneCameras.length ? zoneCameras.map(camera => <article className="camera-device-card" key={camera.id}>
                        <button className="camera-device-preview" onClick={() => openCamera(camera)}><Video size={30}/><span className={camera.status === 'Online' ? 'camera-live' : 'camera-offline'}>{camera.status}</span><small>Open Preview</small></button>
                        <div className="camera-device-info"><strong>{camera.id}</strong><span>{camera.name}</span><small>{camera.location || zone.location || 'Location not set'}</small></div>
                        <div className="camera-device-actions"><button onClick={() => openCamera(camera)} title="Preview"><Eye size={15}/></button><button onClick={() => toggleCamera(camera.id)} title={camera.status === 'Online' ? 'Disable camera' : 'Enable camera'}><Power size={15}/></button></div>
                      </article>) : <p className="camera-empty-zone">No cameras assigned to this zone yet.</p>}
                    </div>}
                  </section>
                )})}
              </div>
            </div>
          )}

          {/* IDENTITIES */}
          {active === 'Identities' && (
            <div className="page-enter">
              <PageHeader title="Criminal Identity Registry" desc="Register, review and maintain authorized identity records. A match is only a lead and must be verified by an officer." action={<button className="primary-btn" onClick={() => openIdentityForm()}><Plus size={17}/> Register Identity</button>} />
              <div className="stats-grid compact-stats identity-status-overview">
                <StatCard icon={ShieldCheck} title="Under Review" value={identities.filter(x => x.status === 'Under Review' || x.status === 'Pending').length} />
                <StatCard icon={Shield} title="Active · Apprehension Required" value={identities.filter(x => x.status === 'Active').length} />
                <StatCard icon={CheckCircle2} title="Case Closed · History" value={deletedIdentities.length} />
              </div>
              <div className="panel table-panel">
                <div className="table-heading"><h2>Registered Identities</h2><span className="record-count">{filtered(identities).length} Records</span></div>
                <DataTable headers={['Identity ID','Full Name','Age','Assigned Officer','Date Added','Status','Action']}>
                  {filtered(identities).map(person => <tr key={person.id}>
                    <td>{person.criminal_id ?? person.id}</td><td><strong>{person.name}</strong></td><td>{person.age || '—'}</td>
                    <td><strong>{person.assignedOfficer?.trim() || 'Not assigned yet'}</strong></td>
                    <td>{person.added}</td><td><Badge value={person.status || 'Under Review'}/></td>
                    <td><button className="icon-button" title="View full record" onClick={() => { setSelectedItem(person); setIdentityViewStep(0); setModal('details') }}><Eye size={17}/></button></td>
                  </tr>)}
                </DataTable>
              </div>
            </div>
          )}

          {/* OFFICERS */}
          {active === 'Officers' && (
            <div className="page-enter">
              <PageHeader title="Officer Management" desc="Register personnel, review profiles and manage mobile-app access."
                action={<button className="primary-btn" onClick={() => openOfficerForm()}><UserPlus size={17}/> Add Officer</button>} />
              <div className="officer-grid">
                {filtered(officers).map(officer => (
                  <div className="officer-card officer-card-enhanced" key={officer.id}>
                    <div
                      className={`officer-avatar ${officer.photo ? 'officer-avatar-clickable' : ''}`}
                      role={officer.photo ? 'button' : undefined}
                      tabIndex={officer.photo ? 0 : undefined}
                      title={officer.photo ? 'Click to enlarge photograph' : undefined}
                      onClick={() => officer.photo && openPhotoViewer(officer.photo, `${officer.name} · Officer photograph`)}
                      onKeyDown={e => { if (officer.photo && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPhotoViewer(officer.photo, `${officer.name} · Officer photograph`) } }}
                    >{officer.photo ? <img src={officer.photo} alt={officer.name}/> : <UserRound size={30}/>}</div>
                    <h3>{officer.name}</h3><p>{officer.id}</p>
                    <div className="officer-meta"><span>{officer.role || 'Officer'}</span><span>{officer.zone || 'Zone not assigned'}</span><span>{officer.phone || 'Phone not added'}</span></div>
                    <Badge value={officer.status || 'On Duty'}/>
                    <div className="officer-card-actions">
                      <button type="button" className="outline-btn" onClick={() => { setSelectedOfficer(officer); setOfficerViewStep(0); setModal('officer-view') }}><Eye size={15}/> View</button>
                      <button type="button" className="outline-btn" onClick={() => openOfficerForm(officer)}><Pencil size={15}/> Edit</button>
                      <button type="button" className="icon-button history-delete-btn" title="Delete officer profile" onClick={() => permanentlyDeleteOfficer(officer)}><Trash2 size={15}/></button>
                    </div>
                  </div>
                ))}
              </div>
              {!officers.length && <div className="panel" style={{padding:24,textAlign:'center'}}>No officers registered yet.</div>}
            </div>
          )}

          {/* VERIFICATION */}

          {active === 'Verification' && (

            <div className="page-enter">

              <PageHeader
                title="Candidate Verification"
                desc="Review candidate records and update verification status."
              />

              <div className="panel table-panel">

                <div className="table-heading">
                  <h2>Verification Requests</h2>
                  <span className="record-count">
                    {verifications.filter(v => v.status === 'Pending').length} Pending
                  </span>
                </div>

                <DataTable headers={['Case ID', 'Candidate', 'Camera', 'Time', 'Status', 'Action']}>

                  {filtered(verifications).map(item => (

                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.camera}</td>
                      <td>{item.time}</td>
                      <td><Badge value={item.status} /></td>
                      <td>

                        {item.status === 'Pending' ? (

                          <div className="action-group">

                            <button
                              className="approve-btn"
                              onClick={() => updateVerification(item.id, 'Verified')}
                            >
                              <Check size={15} /> Approve
                            </button>

                            <button
                              className="reject-btn"
                              onClick={() => updateVerification(item.id, 'Rejected')}
                            >
                              <X size={15} /> Reject
                            </button>

                          </div>

                        ) : (
                          <span className="muted-text">{item.status}</span>
                        )}

                      </td>
                    </tr>

                  ))}

                </DataTable>

              </div>

            </div>

          )}

          {/* HISTORY */}

          {active === 'History' && (

            <div className="page-enter">

              <PageHeader
                title="Activity History"
                desc="View previous alerts, verification actions and system events."
              />

              <div className="panel table-panel">

                <div className="table-heading">
                  <h2>Historical Records</h2>

                  <button className="outline-btn" onClick={() => notify('History refreshed')}>
                    <RefreshCw size={16} /> Refresh
                  </button>

                </div>

                <DataTable headers={['Record ID', 'Candidate', 'Camera', 'Zone', 'Time', 'Status', 'Action']}>

                  {serverHistory.map(item => ({ id: `ALT-${item.alert_id}`, name: item.candidate_name, camera: item.camera_name || '—', zone: item.zone || '—', time: item.created_at ? new Date(item.created_at).toLocaleString() : '', status: item.status })).map(item => (

                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.name}</td>
                      <td>{item.camera}</td>
                      <td>{item.zone}</td>
                      <td>{item.time}</td>
                      <td><Badge value={item.status} /></td>
                      <td><span className="muted-text">Retained</span></td>
                    </tr>

                  ))}

                </DataTable>
              </div>

              <div className="panel table-panel" style={{marginTop:18}}>
                <div className="table-heading"><h2>Archived Identity Records</h2><span className="record-count">{deletedIdentities.length} Records</span></div>
                {deletedIdentities.length ? <DataTable headers={['Identity ID','Name','Archived On','Archived By','Reason','Action']}>
                  {deletedIdentities.map(person=><tr key={`${person.id}-${person.archivedAt}`}><td>{person.id}</td><td>{person.name}</td><td>{person.archivedAt}</td><td>{person.archivedBy}</td><td>{person.archiveReason}</td><td><button className="icon-button" title="View archived record" onClick={()=>{setSelectedItem(person);setIdentityViewStep(0);setModal('details')}}><Eye size={16}/></button><button className="outline-btn identity-restore-btn" onClick={()=>restoreArchivedIdentity(person)}><RefreshCw size={14}/> Restore</button><button type="button" className="icon-button history-delete-btn" title="Permanently delete archived record" aria-label={`Permanently delete ${person.name}`} onClick={()=>permanentlyDeleteArchivedIdentity(person)}><Trash2 size={15}/></button></td></tr>)}
                </DataTable> : <p className="muted-text" style={{padding:16}}>Archived identity records will appear here.</p>}
              </div>
              <div className="panel table-panel" style={{marginTop:18}}>
                <div className="table-heading"><h2>Archived Officer Profiles</h2><span className="record-count">{archivedOfficers.length} Records</span></div>
                {archivedOfficers.length ? <DataTable headers={['Officer ID','Name','Designation','Archived On','Archived By','Action']}>
                  {archivedOfficers.map(officer=><tr key={`${officer.id}-${officer.archivedAt}`}><td>{officer.id}</td><td>{officer.name}</td><td>{officer.role || 'Officer'}</td><td>{officer.archivedAt}</td><td>{officer.archivedBy}</td><td><button type="button" className="outline-btn identity-restore-btn" onClick={()=>restoreArchivedOfficer(officer)}><RefreshCw size={14}/> Restore</button><button type="button" className="icon-button history-delete-btn" title="Permanently delete officer" onClick={()=>permanentlyDeleteArchivedOfficer(officer)}><Trash2 size={15}/></button></td></tr>)}
                </DataTable> : <p className="muted-text" style={{padding:16}}>Deleted officer profiles will appear here.</p>}
              </div>
            </div>
          )}

          {/* AUDIT LOGS */}

          {active === 'Audit Logs' && (

            <div className="page-enter">

              <PageHeader
                title="Audit Logs"
                desc="Track administrative activities and system operations."
                action={
                  <button className="outline-btn" onClick={() => notify('Export prepared for demo')}>
                    <Download size={17} /> Export
                  </button>
                }
              />

              <div className="panel table-panel">

                <div className="table-heading">
                  <h2>System Activity Logs</h2>
                </div>

                <DataTable headers={['Event', 'Description', 'Time', 'Type']}>

                  {serverAuditLogs.filter(item => !search || `${item.action} ${item.entity_type || ''} ${item.officer_name || ''}`.toLowerCase().includes(search.toLowerCase())).map(item => (
                    <tr key={item.log_id}>
                      <td>LOG-{item.log_id}</td>
                      <td>{item.action} · {item.entity_type || 'system'} · {item.officer_name || 'System'}</td>
                      <td>{item.created_at ? new Date(item.created_at).toLocaleString() : '—'}</td>
                      <td><Badge value="Recorded" /></td>
                    </tr>
                  ))}

                </DataTable>

              </div>

            </div>

          )}

          {/* SETTINGS */}

          {active === 'Settings' && (

            <div className="page-enter">

              <PageHeader
                title="System Settings"
                desc="Manage application preferences and system notifications."
              />

              <div className="settings-grid">

                <div className="panel settings-panel">

                  <h2><SlidersHorizontal size={21} /> General Preferences</h2>

                  <SettingRow
                    title="Push Notifications"
                    desc="Receive important system notifications."
                    value={settings.notifications}
                    onChange={() => setSettings(s => ({ ...s, notifications: !s.notifications }))}
                  />

                  <SettingRow
                    title="Alert Notifications"
                    desc="Get notified when a new candidate alert is generated."
                    value={settings.alerts}
                    onChange={() => setSettings(s => ({ ...s, alerts: !s.alerts }))}
                  />

                  <SettingRow
                    title="Notification Sound"
                    desc="Play a sound for incoming alerts."
                    value={settings.sound}
                    onChange={() => setSettings(s => ({ ...s, sound: !s.sound }))}
                  />

                  <SettingRow
                    title="Auto Refresh"
                    desc="Automatically refresh dashboard information."
                    value={settings.autoRefresh}
                    onChange={() => setSettings(s => ({ ...s, autoRefresh: !s.autoRefresh }))}
                  />

                  <button className="primary-btn save-btn" onClick={() => notify('Settings saved successfully')}>
                    <Save size={17} /> Save Preferences
                  </button>

                </div>

                <div className="panel settings-panel">

                  <h2><ShieldCheck size={21} /> System Information</h2>

                  <div className="info-row">
                    <span>Application</span>
                    <strong>CrimeVision</strong>
                  </div>

                  <div className="info-row">
                    <span>Version</span>
                    <strong>2.0</strong>
                  </div>

                  <div className="info-row">
                    <span>Team</span>
                    <strong>MetaMorph</strong>
                  </div>

                  <div className="info-row">
                    <span>Interface Status</span>
                    <Badge value="Active" />
                  </div>

                  <div className="demo-notice">
                    <CircleAlert size={19} />
                    <p>Backend integration is pending. Current records are demonstration data.</p>
                  </div>

                </div>

              </div>

            </div>

          )}

        </section>

      </main>

      {/* ALERT REVIEW / VIEW / EDIT MODAL */}

      {modal === 'alert-review' && selectedItem && alertDraft && (
        <div className="alert-review-overlay" onClick={() => setModal('')}>
          <section className="alert-review-modal" onClick={e => e.stopPropagation()}>
            <header className="alert-review-header">
              <div>
                <span className="alert-review-eyebrow">ALERT INFORMATION · {alertModalMode.toUpperCase()}</span>
                <h2>{alertModalMode === 'view' ? 'Candidate Details' : alertModalMode === 'edit' ? 'Edit Officer Review' : 'Review Candidate Alert'}</h2>
                <p>{selectedItem.id} <span>·</span> {selectedItem.camera} <span>·</span> {selectedItem.zone}</p>
              </div>
              <button className="alert-review-close" onClick={() => setModal('')} aria-label="Close dialog"><X size={20} /></button>
            </header>

            <form onSubmit={submitAlertReview}>
              <div className="alert-photo-grid">
                <PhotoPanel title="Captured Photo" subtitle="Camera-detected image" icon={Camera} image={selectedItem.capturedPhoto} />
                <PhotoPanel title="Reference Photo" subtitle="Database reference image" icon={UserRound} image={selectedItem.referencePhoto} />
              </div>

              <section className="alert-detail-section">
                <div className="alert-section-heading-row">
                  <div className="alert-section-title"><ShieldCheck size={19} /><div><h3>Candidate & Detection Details</h3><p>Review and correct the candidate record before submitting.</p></div></div>
                  {alertModalMode !== 'view' && <button type="button" className="details-edit-toggle" onClick={() => setDetailsEditing(v => !v)}><Pencil size={14}/>{detailsEditing ? 'Done Editing' : 'Edit Details'}</button>}
                </div>
                <div className={`alert-detail-grid ${detailsEditing ? 'is-editing' : ''}`}>
                  {[
                    ['name','Candidate Name'],['age','Age'],['bloodGroup','Blood Group'],['zone','Detection Zone'],['camera','Camera Number'],['location','Live Location'],['history','Criminal History / Record'],['crimeYear','Crime Year'],['detectionDate','Detection Date'],['detectionTime','Detection Time (24 Hours)'],['confidence','Match Confidence'],['severity','Alert Severity']
                  ].map(([key,label]) => <div className="alert-detail-tile" key={key}><label>{label}</label>{detailsEditing ? (key === 'severity' ? <select className="alert-detail-input" value={alertDraft[key] || 'Medium'} onChange={e => setAlertDraft(d => ({...d,[key]:e.target.value}))}><option>Low</option><option>Medium</option><option>High</option></select> : <input className="alert-detail-input" value={alertDraft[key] ?? ''} onChange={e => setAlertDraft(d => ({...d,[key]:e.target.value}))}/>) : <strong>{alertDraft[key] || 'Not available'}</strong>}</div>)}
                </div>
                <p className="alert-review-note">Face-match alerts are leads for officer verification; the match alone does not establish guilt or confirm a crime.</p>
              </section>

              <section className="alert-assessment-section">
                <div className="alert-section-title"><CircleAlert size={19} /><h3>Officer Assessment</h3></div>
                <div className="assessment-intro"><div><label className="alert-field-label">Crime Level Assessment</label><p>Select review priority based on the available record. This is an officer assessment, not a finding of guilt.</p></div><span className={`assessment-current ${String(alertDraft.crimeLevel || 'Low').toLowerCase()}`}>{alertDraft.crimeLevel || 'Low'} priority</span></div>
                <div className="crime-level-options">{[{v:'Low',d:'Routine review'},{v:'Medium',d:'Further verification'},{v:'High',d:'Priority review'}].map(({v,d}) => <button type="button" disabled={alertModalMode === 'view'} className={`crime-level-option ${alertDraft.crimeLevel === v ? 'selected' : ''} ${v.toLowerCase()}`} key={v} onClick={() => setAlertDraft(a => ({...a,crimeLevel:v}))}><span className="crime-level-letter">{v[0]}</span><span><strong>{v}</strong><small>{d}</small></span><i>{alertDraft.crimeLevel === v ? '✓' : ''}</i></button>)}</div>

                <label className="alert-field-label description-field-label" htmlFor="officer-description">Officer Description / Overview</label>
                <textarea
                  id="officer-description"
                  className="officer-description-input"
                  value={alertDraft.description}
                  readOnly={alertModalMode === 'view'}
                  onChange={e => setAlertDraft(d => ({ ...d, description: e.target.value }))}
                  placeholder={alertModalMode === 'view' ? 'No officer description has been recorded.' : 'Enter your observations, verification notes and action taken...'}
                  rows={4}
                />
              </section>

              <footer className="alert-review-footer">
                <button type="button" className="alert-secondary-button" onClick={() => setModal('')}>{alertModalMode === 'view' ? 'Close' : 'Cancel'}</button>
                {alertModalMode !== 'view' && (
                  <button type="submit" className="alert-submit-button">
                    <Check size={17} /> {alertModalMode === 'edit' ? 'Save Changes' : 'Submit & Acknowledge'}
                  </button>
                )}
              </footer>
            </form>
          </section>
        </div>
      )}

      {/* MODALS */}

      {modal && modal !== 'alert-review' && (

        <div className="modal-overlay" onClick={() => setModal('')}>

          <div className="modal-box" onClick={e => e.stopPropagation()}>

            <button className="modal-close" onClick={() => setModal('')}>
              <X />
            </button>

            {modal === 'officer-profile' && profileDraft && <>
              <h2>Officer Profile</h2><p>Update your account and assigned duty details.</p>
              <form onSubmit={saveProfile}>
                {[['fullName','Full Name'],['age','Age'],['bloodGroup','Blood Group'],['batchNo','Batch Number'],['assignedZone','Assigned Zone'],['designation','Designation'],['employeeId','Employee ID'],['phone','Phone Number']].map(([key,label]) => <ReactProfileField key={key} field={key} label={label} value={profileDraft[key] || ''} onChange={value => setProfileDraft(d => ({...d,[key]:value}))} />)}
                <label>Email Address</label><input value={profileDraft.email || ''} readOnly />
                <div className="modal-form-actions"><button type="button" className="modal-cancel-btn" onClick={() => setModal('')}>Cancel</button><button type="submit" className="primary-btn"><Save size={16}/> Save Profile</button></div>
              </form>
            </>}

            {modal === 'camera-add' && (<>
              <h2>Add New Camera</h2><p>Register a camera and assign it to a zone.</p>
              <form onSubmit={addCamera}>
                <label>Camera ID</label><input name="cameraId" placeholder="e.g. CAM-06" required/>
                <label>Camera Name</label><input name="cameraName" placeholder="e.g. South Gate" required/>
                <label>Assign Zone</label><select name="zone" required>{zones.map(z => <option key={z.id} value={z.name}>{z.name}</option>)}</select>
                <label>Camera Location</label><input name="location" placeholder="Street, building or landmark"/>
                <label>Stream URL (optional)</label><input name="streamUrl" placeholder="Backend HLS/WebRTC URL"/>
                <div className="scanner-placeholder"><QrCode size={22}/><span>QR / device scan integration placeholder</span></div>
                <div className="modal-form-actions"><button type="button" className="modal-cancel-btn" onClick={() => setModal('')}>Cancel</button><button type="submit" className="primary-btn"><Plus size={17}/> Add Camera</button></div>
              </form></>)}

            {modal === 'zone-add' && (<>
              <h2>Create New Zone</h2><p>Name the area and add its location details.</p>
              <form onSubmit={addZone}>
                <label>Zone Name</label><input name="zoneName" placeholder="e.g. Marine Drive" required/>
                <label>Street / Area</label><input name="zoneLocation" placeholder="Street, landmark or locality"/>
                <label>City / Town</label><input name="city" placeholder="City or town"/>
                <label>State</label><input name="state" placeholder="State"/>
                <label>PIN Code</label><input name="pincode" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" placeholder="6-digit PIN code"/>
                <label>Country</label><input name="country" placeholder="Country" defaultValue="India"/>
                <div className="modal-form-actions"><button type="button" className="modal-cancel-btn" onClick={() => setModal('')}>Cancel</button><button type="submit" className="primary-btn"><Plus size={17}/> Create Zone</button></div>
              </form></>)}

            {modal === 'map-explore' && (<>
              <h2>Location Explorer</h2><p>Choose a geographic level to view the zones and cameras within it.</p>
              <label>View Level</label><select value={mapLevel} onChange={e => setMapLevel(e.target.value)}><option value="country">Country</option><option value="state">State</option><option value="city">City / Town</option></select>
              {mapLevel !== 'country' && <><label>Country</label><select value={mapCountry} onChange={e => setMapCountry(e.target.value)}><option>India</option></select></>}
              {mapLevel !== 'country' && <><label>State</label><select value={mapState} onChange={e => setMapState(e.target.value)}>{[...new Set(zones.map(z => z.state).filter(Boolean))].map(v => <option key={v}>{v}</option>)}</select>{mapLevel === 'city' && <><label>City / Town</label><select value={mapCity} onChange={e => setMapCity(e.target.value)}>{[...new Set(zones.map(z => z.city).filter(Boolean))].map(v => <option key={v}>{v}</option>)}</select></>}</>}
              <div className="map-zone-results">{zones.filter(z => mapLevel === 'country' ? !z.country || z.country === mapCountry : mapLevel === 'state' ? z.country === mapCountry && z.state === mapState : z.country === mapCountry && z.state === mapState && z.city === mapCity).map(z => <button key={z.id} onClick={() => { setSelectedZone(z.name); setModal(''); setActive('Cameras') }}><MapPin size={16}/><span><strong>{z.name}</strong><small>{zoneCameraCount(z.name)} cameras · {z.location}</small></span><ChevronRight size={16}/></button>)}</div>
            </>)}

            {modal === 'identity' && identityDraft && (
              <div className="identity-register-modal">
                <div className="identity-form-header">
                  <div><h2>{identityEditId ? 'Edit Identity Record' : 'Register New Identity'}</h2><p>{['Reference photographs','Personal details','Criminal history','Crime year, date & offence','Identity marks & photographs','Detailed description','Officer responsibility'][identityStep]} · Step {identityStep + 1} of 7</p></div>
                  <div className="identity-step-indicators">{[0,1,2,3,4,5,6].map(n=><i className={n<=identityStep?'done':''} key={n}/>)}</div>
                </div>
                <form onSubmit={e=>{e.preventDefault(); if(identityStep<6){setIdentityStep(v=>v+1);return} saveIdentity(e)}} className={`identity-register-form ${identityStep===4?'identity-marks-step-form':''}`}>
                  {identityStep===0 && <><h3>1. Reference photographs</h3><div className="identity-photo-upload-grid">
                    {[['front','Front Face'],['left','Left Side Face'],['right','Right Side Face']].map(([key,label])=><div className="identity-upload-card" key={key}><strong className="identity-upload-title">{label}</strong><button type="button" className="identity-upload-preview" onClick={()=>identityDraft.photos?.[key]&&openPhotoViewer(identityDraft.photos[key],label)} disabled={!identityDraft.photos?.[key]}>{identityDraft.photos?.[key]?<><img src={identityDraft.photos[key]} alt={label}/><span>Click to enlarge</span></>:<span className="identity-upload-empty"><Camera size={24}/><span>No photo selected</span></span>}</button><label className="identity-photo-select">{identityDraft.photos?.[key]?'Replace photo':'Choose photo'}<input type="file" accept="image/*" onChange={e=>{readIdentityPhoto(key,e.target.files?.[0]);e.target.value=''}}/></label>{identityDraft.photos?.[key]&&<button type="button" className="identity-photo-remove" onClick={()=>deleteIdentityPhoto(key)}>Remove photo</button>}</div>)}
                  </div><p className="identity-form-hint">Add clear reference photos. You can replace them later.</p></>}
                  {identityStep===1 && <><h3>2. Personal details</h3><div className="identity-form-grid">
                    <label>Full Name<input required value={identityDraft.name} onChange={e=>setIdentityDraft(d=>({...d,name:e.target.value}))} placeholder="Enter full name"/></label>
                    <label>Age<input type="number" min="1" max="120" value={identityDraft.age} onChange={e=>setIdentityDraft(d=>({...d,age:e.target.value}))} placeholder="Age"/></label>
                    <label>Blood Group<select value={identityDraft.bloodGroup} onChange={e=>setIdentityDraft(d=>({...d,bloodGroup:e.target.value}))}><option value="">Select blood group</option>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(v=><option key={v}>{v}</option>)}</select></label>
                  </div></>}
                  {identityStep===2 && <><h3>3. Criminal history</h3><p className="identity-form-hint">Add each recorded history separately. Every entry appears in its own box.</p><section className="identity-history-entry"><div className="identity-crime-entry"><input id="identity-crime-input" placeholder="Enter crime history (e.g. Theft, Murder)" onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addCrimeType(e.currentTarget.value);e.currentTarget.value=''}}}/></div><div className="identity-crime-tags editable">{(identityDraft.criminalHistory||[]).map((crime,index)=><div className="identity-crime-history-card" key={`${crime}-${index}`}><span>{crime}</span><button type="button" aria-label={`Remove ${crime}`} onClick={()=>setIdentityDraft(d=>({...d,criminalHistory:d.criminalHistory.filter((_,i)=>i!==index)}))}>×</button></div>)}{!identityDraft.criminalHistory?.length&&<small>No history added yet.</small>}</div><button type="button" className="identity-add-another-btn" onClick={()=>{const el=document.getElementById('identity-crime-input');addCrimeType(el.value);el.value='';el.focus()}}><Plus size={15}/> Add another history</button></section></>}
                  {identityStep===3 && <><h3>4. Crime year, date & offence</h3><p className="identity-form-hint">Record the year, date and offence for each event. Use the button to add another record.</p><section className="identity-history-entry">{(identityDraft.crimeEvents||[]).map((event,index)=><div className="identity-crime-event" key={index}><label>Year<input value={event.year} onChange={e=>updateCrimeEvent(index,'year',e.target.value)} placeholder="YYYY"/></label><label>Date<input type="date" value={event.date} onChange={e=>updateCrimeEvent(index,'date',e.target.value)}/></label><label>Offence<input value={event.crime} onChange={e=>updateCrimeEvent(index,'crime',e.target.value)} placeholder="Enter offence"/></label><button type="button" className="icon-button" aria-label="Remove offence" onClick={()=>setIdentityDraft(d=>({...d,crimeEvents:d.crimeEvents.filter((_,i)=>i!==index)}))}><Trash2 size={16}/></button></div>)}{!identityDraft.crimeEvents?.length&&<p className="identity-form-hint">No offence records added yet.</p>}<button type="button" className="identity-add-another-btn" onClick={()=>setIdentityDraft(d=>({...d,crimeEvents:[...(d.crimeEvents||[]),{year:'',date:'',crime:''}]}))}><Plus size={15}/> Add another offence record</button></section></>}
                  {identityStep===4 && <><h3>5. Identity marks & photographs</h3><p className="identity-form-hint">Add clear photos of visible identifying marks, if available. You can upload multiple photos and remove them later.</p>
                    <label className="identity-upload-card identity-marks-add-card"><Camera size={24}/><strong>Add Identity Mark</strong><small>Choose one or more photos</small><input type="file" accept="image/*" multiple onChange={e=>{Array.from(e.target.files||[]).forEach(file=>readIdentityPhoto('marks',file));e.target.value=''}}/></label>
                    <div className="identity-marks-photo-scroll">
                      <div className="identity-photo-upload-grid identity-marks-upload-grid">
                        {(identityDraft.marksPhotos||[]).map((src,i)=><div className="identity-upload-card identity-marks-photo-card" key={i}><strong className="identity-upload-title">Identity Mark {i+1}</strong><button type="button" className="identity-upload-preview" onClick={()=>openPhotoViewer(src,`Identity mark ${i+1}`)}><img src={src} alt={`Identity mark ${i+1}`}/><span>Click to enlarge</span></button><button type="button" className="identity-photo-remove" onClick={()=>setIdentityDraft(d=>({...d,marksPhotos:d.marksPhotos.filter((_,n)=>n!==i)}))}>Remove photo</button></div>)}
                        {!(identityDraft.marksPhotos||[]).length&&<p className="identity-form-hint identity-marks-empty-hint">No photos added yet. Select “Add Identity Mark” to upload photographs.</p>}
                      </div>
                    </div></>}
                  {identityStep===5 && <><h3>6. Detailed description</h3><p className="identity-form-hint">Add relevant distinguishing details or case-related observations. Maximum 1,000 words.</p><label className="identity-description-field">Description<textarea className="identity-description-textarea" rows="10" maxLength={7500} value={identityDraft.description||''} onChange={e=>{const words=e.target.value.trim().split(/\s+/).filter(Boolean);const value=words.length>1000?words.slice(0,1000).join(' '):e.target.value;setIdentityDraft(d=>({...d,description:value}))}} placeholder="Write a clear, factual description here..."/></label><div className="identity-description-count">{(identityDraft.description||'').trim() ? (identityDraft.description||'').trim().split(/\s+/).length : 0} / 1,000 words</div></>}
                  {identityStep===6 && <><h3>7. Officer responsibility</h3><div className="identity-form-grid"><label>Registered By<input readOnly value={`${currentUser?.fullName||currentUser?.username||'Authorized officer'} · ${currentUser?.employeeId||'ID pending'}`}/></label><label>Registering Officer ID<input readOnly value={currentUser?.employeeId||currentUser?.username||'ID pending'}/></label><label className="identity-wide-field">Assign Investigating Officer (optional)<select value={identityDraft.assignedOfficerId||''} onChange={e=>{const officer=officers.find(o=>o.id===e.target.value);setIdentityDraft(d=>({...d,assignedOfficerId:e.target.value,assignedOfficer:officer?.name||''}))}}><option value="">Not assigned yet</option>{officers.map(o=><option key={o.id} value={o.id}>{o.name} · {o.id} · {o.zone}</option>)}</select></label></div><p className="identity-form-hint">Registration details are captured from the signed-in account. An investigating officer can also be assigned later.</p></>}
                  <div className="identity-form-actions"><button type="button" className="modal-cancel-btn" onClick={()=>identityStep>0?setIdentityStep(v=>v-1):(setModal(''),setIdentityDraft(null),setIdentityEditId(null))}>{identityStep===0?'Cancel':'← Back'}</button><span className="identity-form-action-spacer"/>{identityStep<6?<button type="submit" className="primary-btn">Next <ChevronRight size={16}/></button>:<button type="submit" className="primary-btn"><Save size={16}/>{identityEditId?'Save Changes':'Register Identity'}</button>}</div><label className="identity-wide-field" style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      marginTop: '16px'
                    }}>
                      <input
                        type="checkbox"
                        checked={!!identityDraft.consentGiven}
                        onChange={e => setIdentityDraft(d => ({
                          ...d,
                          consentGiven: e.target.checked
                        }))}
                        style={{ width: '16px', marginTop: '3px', flexShrink: 0 }}
                      />
                      <span>
                        I confirm that the individual has provided explicit,
                        informed consent for collecting and processing their
                        facial biometric data for the stated purpose.
                      </span>
                    </label>
                </form>
              </div>
            )}

            {modal === 'officer' && officerDraft && (
              <div className="officer-register-wizard">
                <div className="officer-wizard-heading"><div><h2>{officerEditId ? 'Edit Officer Profile' : 'Register New Officer'}</h2><p>{['Profile photograph','Personal & service details','Mobile app credentials','Access permissions'][officerStep]} · Step {officerStep + 1} of 4</p></div><div className="officer-wizard-indicators">{[0,1,2,3].map(n=><i key={n} className={n<=officerStep?'done':''}/>)}</div></div>
                <form onSubmit={e => {
                  // The wizard must never save while the user is moving between steps.
                  // Only the final permissions step is allowed to call saveOfficer.
                  if (officerStep < 3) {
                    e.preventDefault()
                    setOfficerStep(step => Math.min(3, step + 1))
                    return
                  }
                  saveOfficer(e)
                }} className="officer-wizard-form">
                  {officerStep===0 && <section className="officer-wizard-step"><h3>1. Officer photograph</h3><p className="officer-step-hint">Add a clear, recent photograph for officer identification.</p><label className="officer-photo-upload">{officerDraft.photo ? <img src={officerDraft.photo} alt="Officer preview"/> : <><Camera size={30}/><strong>Upload officer photo</strong><span>JPG, PNG · Maximum 5 MB</span></>}<input type="file" accept="image/*" onChange={e=>readOfficerPhoto(e.target.files?.[0])}/></label>{officerDraft.photo&&<button type="button" className="outline-btn" onClick={()=>updateOfficerDraft('photo','')}>Remove photo</button>}</section>}
                  {officerStep===1 && <section className="officer-wizard-step"><h3>2. Personal & service details</h3><div className="officer-fields-grid">
                    <label>Full Name<input value={officerDraft.name} onChange={e=>updateOfficerDraft('name',e.target.value)} placeholder="Officer full name" required/></label>
                    <label>Phone Number<input type="tel" value={officerDraft.phone} onChange={e=>updateOfficerDraft('phone',e.target.value)} placeholder="Mobile number" required/></label>
                    <label>Email Address<input type="email" value={officerDraft.email} onChange={e=>updateOfficerDraft('email',e.target.value)} placeholder="officer@department.gov" required/></label>
                    <label>Age<input type="number" min="18" max="100" value={officerDraft.age} onChange={e=>updateOfficerDraft('age',e.target.value)} placeholder="Age"/></label>
                    <label>Blood Group<select value={officerDraft.bloodGroup} onChange={e=>updateOfficerDraft('bloodGroup',e.target.value)}><option value="">Select blood group</option>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(x=><option key={x}>{x}</option>)}</select></label>
                    <label>Designation<select value={officerDraft.role} onChange={e=>updateOfficerDraft('role',e.target.value)}>{['Officer','Senior Officer','Inspector','Sub-Inspector','Deputy Superintendent','Administrator'].map(x=><option key={x}>{x}</option>)}</select></label>
                    <label>Assigned Zone<select value={officerDraft.zone} onChange={e=>updateOfficerDraft('zone',e.target.value)}>{zones.map(z=><option key={z.id} value={z.name}>{z.name}</option>)}</select></label>
                  </div></section>}
                  {officerStep===2 && <section className="officer-wizard-step"><h3>3. Mobile app login credentials</h3><p className="officer-step-hint">Create the officer's unique user ID and password for the CrimeVision mobile app.</p><div className="officer-fields-grid"><label>App User ID<input value={officerDraft.username} onChange={e=>updateOfficerDraft('username',e.target.value)} placeholder="e.g. officer.rahul" autoComplete="off" required/></label>
                    <label>Password<div className="officer-password-wrap"><input type={showOfficerPassword?'text':'password'} value={officerDraft.password} onChange={e=>updateOfficerDraft('password',e.target.value)} autoComplete="new-password" placeholder="Minimum 8 characters" required/><button type="button" onClick={()=>setShowOfficerPassword(v=>!v)} aria-label="Toggle password visibility"><Eye size={17}/></button></div></label>
                    <label>Confirm Password<div className="officer-password-wrap"><input type={showOfficerConfirmPassword?'text':'password'} value={officerDraft.confirmPassword} onChange={e=>updateOfficerDraft('confirmPassword',e.target.value)} autoComplete="new-password" placeholder="Re-enter password" required/><button type="button" onClick={()=>setShowOfficerConfirmPassword(v=>!v)} aria-label="Toggle confirm password visibility"><Eye size={17}/></button></div></label>
                  </div><div className="officer-credential-actions"><button type="button" className="outline-btn" onClick={suggestOfficerPassword}><RefreshCw size={15}/> Suggest secure password</button><button type="button" className="outline-btn" onClick={()=>setOfficerResetMode(v=>!v)}>Forgot / Reset password?</button></div>
                  {officerResetMode&&<div className="officer-reset-panel"><strong>Password recovery contact (Control Room Officer)</strong><p>Reset instructions must be sent through the connected backend service.</p><label>Control Room email<input type="email" value={officerDraft.resetContact} onChange={e=>updateOfficerDraft('resetContact',e.target.value)} placeholder="controlroom@department.gov"/></label><label>Control Room phone<input type="tel" value={officerDraft.resetPhone} onChange={e=>updateOfficerDraft('resetPhone',e.target.value)} placeholder="Registered control room number"/></label></div>}
                  <p className="officer-security-note">Demo frontend note: credentials are currently stored in browser storage for prototype testing. Production authentication must be handled by the backend with password hashing and verified reset codes.</p></section>}
                  {officerStep===3 && <section className="officer-wizard-step"><h3>4. Mobile app access permissions</h3><p className="officer-step-hint">Choose which modules this officer can access. You can change these permissions later from Edit.</p><div className="officer-access-grid">{[['dashboard','Dashboard'],['alerts','Live Alerts'],['cameras','Cameras'],['identities','Identities'],['officers','Officer Management'],['verification','Verification'],['history','History'],['auditLogs','Audit Logs'],['settings','Settings']].map(([key,label])=><label key={key} className="officer-access-option"><input type="checkbox" checked={!!officerDraft.access[key]} onChange={e=>updateOfficerDraft('access',{...officerDraft.access,[key]:e.target.checked})}/><span>{label}</span></label>)}</div><div className="officer-review-summary"><strong>Officer registration summary</strong><span>{officerDraft.name || 'Name not entered'} · {officerDraft.role} · {officerDraft.zone}</span><span>{Object.values(officerDraft.access).filter(Boolean).length} module permissions enabled</span></div></section>}
                  <footer className="officer-wizard-footer"><button type="button" className="modal-cancel-btn" onClick={()=>officerStep>0?setOfficerStep(v=>v-1):(setModal(''),setOfficerDraft(null))}>{officerStep===0?'Cancel':'← Back'}</button><span className="officer-footer-spacer"/>{officerStep<3?<button type="submit" className="primary-btn">Next <ChevronRight size={16}/></button>:<button type="submit" className="primary-btn"><Save size={16}/>{officerEditId?'Save Changes':'Register Officer'}</button>}</footer>
                </form>
              </div>
            )}

            {modal === 'officer-view' && selectedOfficer && (
              <div className="officer-register-wizard officer-view-wizard"><div className="officer-wizard-heading"><div><h2>{selectedOfficer.name}</h2><p>{selectedOfficer.id} · Officer profile · Step {officerViewStep+1} of 4</p></div><div className="officer-wizard-indicators">{[0,1,2,3].map(n=><i key={n} className={n<=officerViewStep?'done':''}/>)}</div></div>
                <div className="officer-wizard-step officer-view-content">{officerViewStep===0&&<><h3>1. Profile photograph</h3><div
                    className={`officer-view-photo ${selectedOfficer.photo ? 'officer-view-photo-clickable' : ''}`}
                    role={selectedOfficer.photo ? 'button' : undefined}
                    tabIndex={selectedOfficer.photo ? 0 : undefined}
                    title={selectedOfficer.photo ? 'Click to enlarge photograph' : undefined}
                    onClick={() => selectedOfficer.photo && openPhotoViewer(selectedOfficer.photo, `${selectedOfficer.name} · Officer photograph`)}
                    onKeyDown={e => { if (selectedOfficer.photo && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPhotoViewer(selectedOfficer.photo, `${selectedOfficer.name} · Officer photograph`) } }}
                  >{selectedOfficer.photo?<img src={selectedOfficer.photo} alt={selectedOfficer.name}/>:<UserRound size={46}/>}</div></>}
                  {officerViewStep===1&&<><h3>2. Personal & service details</h3><div className="officer-view-info-grid">{[['Full Name',selectedOfficer.name],['Phone Number',selectedOfficer.phone],['Email Address',selectedOfficer.email],['Age',selectedOfficer.age],['Blood Group',selectedOfficer.bloodGroup],['Designation',selectedOfficer.role],['Assigned Zone',selectedOfficer.zone],['Officer ID',selectedOfficer.id]].map(([k,v])=><div key={k}><span>{k}</span><strong>{v||'Not provided'}</strong></div>)}</div></>}
                  {officerViewStep===2&&<><h3>3. Mobile app account</h3><div className="officer-view-info-grid"><div><span>App User ID</span><strong>{selectedOfficer.username||'Not configured'}</strong></div><div><span>Password</span><strong>•••••••• (hidden)</strong></div><div><span>Password recovery email</span><strong>{selectedOfficer.resetContact||'Control room email not configured'}</strong></div><div><span>Recovery phone</span><strong>{selectedOfficer.resetPhone||'Control room phone not configured'}</strong></div></div><p className="officer-security-note">Password is never displayed in the profile viewer.</p></>}
                  {officerViewStep===3&&<><h3>4. Access permissions</h3><div className="officer-view-access-grid">{[['dashboard','Dashboard'],['alerts','Live Alerts'],['cameras','Cameras'],['identities','Identities'],['officers','Officer Management'],['verification','Verification'],['history','History'],['auditLogs','Audit Logs'],['settings','Settings']].map(([key,label])=><div key={key} className={selectedOfficer.access?.[key]?'allowed':'denied'}><span>{label}</span><strong>{selectedOfficer.access?.[key]?'Allowed':'No access'}</strong></div>)}</div></>}
                </div><footer className="officer-wizard-footer"><button type="button" className="modal-cancel-btn" onClick={()=>officerViewStep>0?setOfficerViewStep(v=>v-1):setModal('')}>{officerViewStep===0?'Close':'← Back'}</button><span className="officer-footer-spacer"/>{officerViewStep<3?<button type="button" className="primary-btn" onClick={()=>setOfficerViewStep(v=>Math.min(3,v+1))}>Next <ChevronRight size={16}/></button>:<button type="button" className="primary-btn" onClick={()=>openOfficerForm(selectedOfficer)}><Pencil size={15}/> Edit Profile & Access</button>}</footer>
              </div>
            )}

            {modal === 'camera' && selectedItem && (
              <div className="camera-viewer-modal" style={{ left: `${cameraPosition.x}px`, top: `${cameraPosition.y}px` }} onClick={e => e.stopPropagation()}>
                <div className="camera-viewer-top" onPointerDown={startCameraDrag} onPointerMove={moveCameraDrag} onPointerUp={stopCameraDrag} onPointerCancel={stopCameraDrag}><div><small>CAMERA MONITOR</small><h2>{selectedItem.id} <span>· {selectedItem.zone}</span></h2><p><MapPin size={14}/> {selectedItem.location || 'Location not specified'}</p></div><button className="modal-close" onClick={() => setModal('')}><X/></button></div>
                <div className="camera-viewer-tabs"><button className={cameraTab === 'live' ? 'active' : ''} onClick={() => setCameraTab('live')}><Radio size={15}/> Live View</button><button className={cameraTab === 'playback' ? 'active' : ''} onClick={() => setCameraTab('playback')}><Play size={15}/> Playback</button><button onClick={() => toggleCamera(selectedItem.id)}><Settings size={15}/> {selectedItem.status === 'Online' ? 'Disable' : 'Enable'}</button></div>
                <div className="camera-screen-placeholder" style={{ position: 'relative', overflow: 'hidden', minHeight: 280 }}>
                  <div className="camera-screen-label">{selectedItem.id} | {selectedItem.zone}</div>
                  {selectedItem.id === 'CAM-01' && cameraTab === 'live' && cameraPlaying && workerCameraStatus === 'online' && workerCameraEnabled ? (
                    <img
                      src="http://127.0.0.1:8001/camera/stream"
                      alt="Live Laptop Webcam preview"
                      style={{ display: 'block', width: '100%', height: '100%', minHeight: 280, objectFit: 'contain', background: '#080808' }}
                    />
                  ) : (
                    <div style={{ minHeight: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 20 }}>
                      <Video size={48}/>
                      <strong>{selectedItem.id === 'CAM-01' ? (workerCameraStatus === 'online' && workerCameraEnabled ? 'Live preview paused' : 'Laptop Webcam is offline') : 'Demo camera — not connected'}</strong>
                      <span>{selectedItem.id === 'CAM-01' ? (workerCameraError || (workerCameraEnabled ? 'Waiting for the camera worker to become online.' : 'Enable the camera to view the live feed.')) : 'Only CAM-01 is connected to the local camera worker.'}</span>
                    </div>
                  )}
                  <small style={{ position: 'absolute', right: 12, bottom: 10 }}>{cameraTab === 'playback' ? 'PLAYBACK NOT CONNECTED' : selectedItem.id === 'CAM-01' ? 'LIVE WORKER FEED' : 'DEMO FEED'}</small>
                </div>
                <div className="camera-viewer-controls"><button onClick={() => setCameraPlaying(v => !v)}>{cameraPlaying ? <Pause size={17}/> : <Play size={17}/>}</button><button onClick={() => setCameraPlaying(false)}><span>■</span></button><span>{cameraPlaying ? 'Playing' : 'Paused'} · {cameraTab === 'playback' ? 'Playback timeline demo' : 'Live monitoring'}</span><button onClick={() => { const el = document.querySelector('.camera-screen-placeholder'); if (el?.requestFullscreen) el.requestFullscreen() }}><Maximize2 size={16}/></button></div>
                {cameraTab === 'playback' && <div className="camera-playback-controls">
                  <div className="camera-playback-fields">
                    <label>Date <input type="date" defaultValue={new Date().toISOString().slice(0,10)}/></label>
                    <label>From Time <input type="time" step="1" value={playbackFrom} onChange={e=>{setPlaybackFrom(e.target.value);const v=e.target.value.split(':').reduce((a,n)=>a*60+Number(n),0);setPlaybackPosition(Math.max(v,Math.min(playbackPosition,playbackTo.split(':').reduce((a,n)=>a*60+Number(n),0))))}}/></label>
                    <label>To Time <input type="time" step="1" value={playbackTo} onChange={e=>setPlaybackTo(e.target.value)}/></label>
                    <label>Speed <select defaultValue="1x" aria-label="Playback speed"><option>0.5x</option><option>1x</option><option>2x</option><option>4x</option></select></label>
                  </div>
                  <div className="camera-selected-time"><span>Selected Playback Time</span><strong>{new Date(playbackPosition*1000).toISOString().slice(11,19)}</strong></div>
                  <div className="camera-timeline-wrap"><input className="camera-timeline" type="range" min={playbackFrom.split(':').reduce((a,n)=>a*60+Number(n),0)} max={Math.max(playbackFrom.split(':').reduce((a,n)=>a*60+Number(n),0)+1,playbackTo.split(':').reduce((a,n)=>a*60+Number(n),0))} step="1" value={Math.max(playbackFrom.split(':').reduce((a,n)=>a*60+Number(n),0),Math.min(playbackPosition,playbackTo.split(':').reduce((a,n)=>a*60+Number(n),0)))} onChange={e=>setPlaybackPosition(Number(e.target.value))} aria-label="Playback time from 00:00:00 to 23:59:59"/><div className="camera-timeline-labels"><span>00:00</span><span>04:00</span><span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span><span>23:59</span></div></div>
                  <div className="camera-playback-buttons"><button type="button" onClick={()=>setPlaybackPosition(v=>Math.max(0,v-10))}><SkipBack size={15}/> 10s</button><button type="button" onClick={()=>setCameraPlaying(v=>!v)}>{cameraPlaying?<Pause size={15}/>:<Play size={15}/>}</button><button type="button" onClick={()=>setPlaybackPosition(v=>Math.min(86399,v+10))}>10s <SkipForward size={15}/></button></div>
                </div>}
                <div className="camera-viewer-footer"><Badge value={selectedItem.status}/><span>Drag this panel by its header to reposition.</span></div>
              </div>
            )}

            {modal === 'details' && selectedItem && (
              <div className="identity-detail-modal identity-view-wizard">
                <div className="identity-view-header">
                  <div><h2>{selectedItem.name}</h2><p>{selectedItem.id} · {selectedItem.category || 'Identity record'} · Step {identityViewStep + 1} of 7</p></div>
                  <div className="identity-view-step-indicators">{[0,1,2,3,4,5,6].map(n=><i className={n<=identityViewStep?'done':''} key={n}/>)}</div>
                </div>
                <div className="identity-view-content">
                  {identityViewStep===0 && <><div className="identity-view-section-heading"><h3>1. Reference photographs</h3><Badge value={selectedItem.status || 'Active'}/></div><div className="identity-view-reference-grid">{[['front','Front Face'],['left','Left Side Face'],['right','Right Side Face']].map(([key,label])=><button type="button" key={key} onClick={()=>selectedItem.photos?.[key]&&openPhotoViewer(selectedItem.photos[key],label)}>{selectedItem.photos?.[key]?<><img src={selectedItem.photos[key]} alt={label}/><span>Click to enlarge</span></>:<span className="identity-view-no-photo"><Camera size={22}/>No photo</span>}<small>{label}</small></button>)}</div><p className="identity-view-hint">Reference photographs saved with this identity record.</p></>}
                  {identityViewStep===1 && <><h3>2. Personal details</h3><div className="identity-view-info-grid"><div><span>Full Name</span><strong>{selectedItem.name||'—'}</strong></div><div><span>Age</span><strong>{selectedItem.age||'—'}</strong></div><div><span>Blood Group</span><strong>{selectedItem.bloodGroup||'—'}</strong></div><div><span>Identity Category</span><strong>{selectedItem.category||'—'}</strong></div><div><span>Record Status</span><strong><Badge value={selectedItem.status||'Active'}/></strong></div><div><span>Date Registered</span><strong>{selectedItem.added||'—'}</strong></div></div></>}
                  {identityViewStep===2 && <><h3>3. Criminal history</h3><p className="identity-view-hint">Recorded history entries associated with this identity.</p><div className="identity-view-history-grid">{(selectedItem.criminalHistory||[]).length?selectedItem.criminalHistory.map((crime,i)=><div className="identity-view-history-card" key={`${crime}-${i}`}><span>History {i+1}</span><strong>{crime}</strong></div>):<div className="identity-view-empty">No crime type recorded.</div>}</div></>}
                  {identityViewStep===3 && <><h3>4. Crime year, date & offence</h3><p className="identity-view-hint">Individual dated offence records saved for this identity.</p><div className="identity-view-event-list">{(selectedItem.crimeEvents||[]).length?selectedItem.crimeEvents.map((event,i)=><div className="identity-view-event-card" key={i}><div><span>Record {i+1}</span><strong>{event.crime||'Offence not specified'}</strong></div><div><span>Year</span><strong>{event.year||'—'}</strong></div><div><span>Date</span><strong>{event.date||'—'}</strong></div></div>):<div className="identity-view-empty">No dated crime events recorded.</div>}</div></>}
                  {identityViewStep===4 && <><h3>5. Identity marks & photographs</h3><p className="identity-view-hint">Photographs of visible identifying marks saved with this record.</p><div className="identity-view-mark-grid">{(selectedItem.marksPhotos||(Array.isArray(selectedItem.photos?.marks)?selectedItem.photos.marks:[])).length?(selectedItem.marksPhotos||(Array.isArray(selectedItem.photos?.marks)?selectedItem.photos.marks:[])).map((src,i)=><button type="button" key={i} onClick={()=>openPhotoViewer(src,`Identity Mark ${i+1}`)}><strong>Identity Mark {i+1}</strong><img src={src} alt={`Identity mark ${i+1}`}/><span>Click to enlarge</span></button>):<div className="identity-view-empty">No identity mark photographs recorded.</div>}</div></>}
                  {identityViewStep===5 && <><h3>6. Detailed description</h3><p className="identity-view-hint">Distinguishing details and case-related observations.</p><div className="identity-view-description">{selectedItem.description?.trim()||'No description recorded.'}</div></>}
                  {identityViewStep===6 && <><h3>7. Officer responsibility</h3><div className="identity-view-info-grid"><div><span>Registered By</span><strong>{selectedItem.registeredBy||'Legacy record'}</strong></div><div><span>Registering Officer ID</span><strong>{selectedItem.registeredById||'—'}</strong></div><div><span>Assigned Investigating Officer</span><strong>{selectedItem.assignedOfficer||'Not assigned'}</strong></div><div><span>Investigating Officer ID</span><strong>{selectedItem.assignedOfficerId||'—'}</strong></div></div><p className="identity-legal-note">This record is an investigative reference only. Any automated face match must be independently checked by an authorized officer; it is not proof of guilt.</p></>}
                </div>
                <div className="identity-view-footer"><button type="button" className="modal-cancel-btn" onClick={()=>identityViewStep>0?setIdentityViewStep(v=>v-1):setModal('')}>{identityViewStep===0?'Close':'← Back'}</button><span className="identity-view-footer-spacer"/>{identityViewStep<6?<button type="button" className="primary-btn" onClick={()=>setIdentityViewStep(v=>Math.min(6,v+1))}>Next <ChevronRight size={16}/></button>:<div className="identity-view-final-actions"><button type="button" className="outline-btn" onClick={()=>openIdentityForm(selectedItem)}><Pencil size={15}/> Edit Record</button><button type="button" className="outline-btn" onClick={()=>updateIdentityStatus(selectedItem,'Under Review')}>Under Review</button><button type="button" className="outline-btn" onClick={()=>updateIdentityStatus(selectedItem,'Active')}>Set Active</button>{selectedItem.status==='Closed'?<button type="button" className="outline-btn" onClick={()=>restoreArchivedIdentity(selectedItem)}><RefreshCw size={15}/> Restore</button>:<button type="button" className="danger-btn" onClick={()=>updateIdentityStatus(selectedItem,'Closed')}>Close Case</button>}<button type="button" className="danger-btn" onClick={()=>permanentlyRemoveIdentity(selectedItem)}><Trash2 size={15}/> Archive / Delete</button></div>}</div>
              </div>
            )}

          </div>

        </div>

      )}

      {photoViewer && <div className="identity-photo-viewer-backdrop"><div className="identity-photo-viewer" style={{left:photoViewerPosition.x,top:photoViewerPosition.y}} onClick={e=>e.stopPropagation()}><div className="identity-photo-viewer-head" onPointerDown={e=>{if(e.target.closest('button'))return;e.currentTarget.setPointerCapture(e.pointerId);setPhotoDrag({x:e.clientX-photoViewerPosition.x,y:e.clientY-photoViewerPosition.y})}} onPointerMove={e=>{if(photoDrag){const panel=document.querySelector('.identity-photo-viewer');const width=panel?.offsetWidth||500;const height=panel?.offsetHeight||420;setPhotoViewerPosition({x:Math.min(Math.max(8,e.clientX-photoDrag.x),Math.max(8,window.innerWidth-width-8)),y:Math.min(Math.max(8,e.clientY-photoDrag.y),Math.max(8,window.innerHeight-height-8))})}}} onPointerUp={()=>setPhotoDrag(null)} onPointerCancel={()=>setPhotoDrag(null)}><strong>{photoViewer.title}</strong><button type="button" aria-label="Close photo preview" onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.preventDefault();e.stopPropagation();setPhotoViewer(null)}}><X size={18}/></button></div><img src={photoViewer.src} alt={photoViewer.title}/></div></div>}

      {toast && (
        <div className="toast-message">
          <CheckCircle2 size={19} />
          {toast}
        </div>
      )}

    </div>
  )
}


/* REUSABLE COMPONENTS */

function ReactProfileField({ field, label, value, onChange }) {
  return <><label>{label}</label><input name={field} value={value} onChange={e => onChange(e.target.value)} /></>
}

function PhotoPanel({ title, subtitle, icon: Icon, image }) {
  return (
    <div className="alert-photo-card">
      <div className="alert-photo-card-heading">
        <span><Icon size={17} /></span>
        <div><strong>{title}</strong><small>{subtitle}</small></div>
      </div>
      {image ? (
        <img className="alert-photo-image" src={image} alt={title} />
      ) : (
        <div className="alert-photo-placeholder">
          <Icon size={34} />
          <strong>{title}</strong>
          <small>Awaiting camera / database integration</small>
        </div>
      )}
    </div>
  )
}

function DetailTile({ label, value }) {
  return <div className="alert-detail-tile"><span>{label}</span><strong>{value ?? 'Not available'}</strong></div>
}

function StatCard({ icon: Icon, title, value, badge, type }) {
  return (
    <div className="stat-card">

      <div className="stat-icon">
        <Icon />
      </div>

      <div className="stat-info">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>

      {badge && (
        <span className={`${type}-badge`}>
          {badge}
        </span>
      )}

    </div>
  )
}

function PageHeader({ title, desc, action }) {
  return (
    <div className="module-header">

      <div>
        <h2>{title}</h2>
        <p>{desc}</p>
      </div>

      {action}

    </div>
  )
}

function Badge({ value }) {

  const type = value.toLowerCase().replaceAll(' ', '-')

  return (
    <span className={`status-badge badge-${type}`}>
      {value}
    </span>
  )
}

function DataTable({ headers, children }) {
  return (
    <div className="table-scroll">

      <table>

        <thead>
          <tr>
            {headers.map(header => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {children}
        </tbody>

      </table>

    </div>
  )
}

function SettingRow({ title, desc, value, onChange }) {
  return (
    <div className="setting-row">

      <div>
        <strong>{title}</strong>
        <p>{desc}</p>
      </div>

      <button
        className={`toggle ${value ? 'toggle-active' : ''}`}
        onClick={onChange}
        type="button"
      >
        <span />
      </button>

    </div>
  )
}

function Footer() {
  return (
    <footer>
      <span>© 2026 CrimeVision · Team MetaMorph</span>

      <span>
        <CircleCheck size={14} />
        Prototype Interface · Sample Data Only
      </span>
    </footer>
  )
}

export default App