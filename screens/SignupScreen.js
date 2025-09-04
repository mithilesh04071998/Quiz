import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, Alert, useWindowDimensions } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../context/AuthContext';
import { Picker } from '@react-native-picker/picker';
import { useLanguage } from '../context/LanguageContext';
import config from '../utils/config';


export default function SignupScreen({ navigation }) {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const isWeb = width > 768;

  const [name, setName] = useState('');
  const [dob, setDob] = useState(null);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [examNames, setExamNames] = useState([]);
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const statesAndCities = {
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Rajahmundry', 'Tirupati'],
    'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tezpur', 'Bomdila'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Bihar Sharif'],
    'Chhattisgarh': ['Raipur', 'Bhilai', 'Korba', 'Bilaspur', 'Durg', 'Rajnandgaon'],
    'Delhi': ['New Delhi', 'Central Delhi', 'South Delhi', 'North Delhi', 'East Delhi', 'West Delhi'],
    'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar'],
    'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar'],
    'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Kullu', 'Hamirpur'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar', 'Hazaribagh'],
    'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum', 'Gulbarga', 'Davangere'],
    'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad', 'Alappuzha'],
    'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain', 'Sagar', 'Dewas'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Amravati'],
    'Manipur': ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur'],
    'Meghalaya': ['Shillong', 'Tura', 'Jowai', 'Nongpoh'],
    'Mizoram': ['Aizawl', 'Lunglei', 'Saiha', 'Champhai'],
    'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri'],
    'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Alwar'],
    'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode'],
    'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar', 'Mahbubnagar'],
    'Tripura': ['Agartala', 'Dharmanagar', 'Udaipur', 'Kailashahar'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Varanasi', 'Meerut', 'Allahabad'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Kashipur', 'Rishikesh'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Malda', 'Bardhaman'],
  };

  const handleStateChange = (selectedState) => {
    setState(selectedState);
    setCity(''); // Reset city when state changes
  };

  const availableExams = ['JEE', 'NEET', 'GATE', 'CAT', 'UPSC', 'SSC', 'Banking'];

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const isValidPhone = (phone) =>
    /^[0-9]{10}$/.test(phone);

  const formatDateForAPI = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const toggleExam = (exam) => {
    setExamNames(prev => 
      prev.includes(exam) 
        ? prev.filter(e => e !== exam)
        : [...prev, exam]
    );
  };

  const handleSignup = async () => {
    if (!name || !email || !phone || !state || !city || !password) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    if (!dob) {
      Alert.alert('Missing Information', 'Please select your date of birth.');
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (!isValidPhone(phone)) {
      Alert.alert('Invalid Phone', 'Phone number should be 10 digits.');
      return;
    }

    try {
      console.log('Signup data:', { 
        name, 
        dob: formatDateForAPI(dob),
        email, 
        phone: parseInt(phone), 
        examNames,
        city,
        password 
      });

      const response = await fetch(`${config.BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          dob: formatDateForAPI(dob),
          email, 
          phone: parseInt(phone), 
          examNames,
          city,
          password 
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Signup error:', errorText);
        throw new Error(`Signup failed: ${errorText}`);
      }

      const token = await response.text();
      console.log('Success response:', token);
      login(token);

      Alert.alert('Signup Successful', 'You are now logged in!');
      navigation.navigate('Home');

    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert('Error', `Something went wrong: ${error.message}`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{t('signupToQuizosphere')}</Text>
      
      <TextInput 
        placeholder={t('fullName')} 
        placeholderTextColor="#9ca3af"
        value={name} 
        onChangeText={setName} 
        style={styles.input} 
      />
      
      {/* Remove username field */}
      
      {Platform.OS === 'web' ? (
        <View style={styles.webDateContainer}>
          <style>
            {`
              input[type="date"]::-webkit-calendar-picker-indicator {
                display: none !important;
              }
              input[type="date"]::-webkit-inner-spin-button {
                display: none !important;
              }
              input[type="date"]::-webkit-outer-spin-button {
                display: none !important;
              }
            `}
          </style>
          <input
            style={styles.webDateInput}
            type="date"
            value={dob ? dob.toISOString().split('T')[0] : ''}
            onChange={(e) => {
              if (e.target.value) {
                setDob(new Date(e.target.value));
              }
            }}
            placeholder="Select Date of Birth"
          />
          <Text 
            style={styles.calendarIcon}
            onClick={() => document.querySelector('input[type="date"]').showPicker()}
          >
            📅
          </Text>
        </View>
      ) : (
        <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
          <Text style={styles.dateText}>
            {dob ? `Date of Birth: ${dob.toDateString()}` : 'Select Date of Birth'}
          </Text>
        </TouchableOpacity>
      )}
      
      <TextInput 
        placeholder={t('email')} 
        placeholderTextColor="#9ca3af"
        value={email} 
        onChangeText={setEmail} 
        style={styles.input} 
        keyboardType="email-address" 
      />
      <TextInput 
        placeholder={t('phoneNumber')} 
        placeholderTextColor="#9ca3af"
        value={phone} 
        onChangeText={setPhone} 
        style={styles.input} 
        keyboardType="phone-pad" 
      />
      <Text style={styles.label}>{t('state')}</Text>
      <View style={[styles.pickerContainer, isWeb && styles.pickerContainerWeb]}>
        <Picker
          selectedValue={state}
          onValueChange={handleStateChange}
          style={styles.picker}
        >
          <Picker.Item label={t('selectState')} value="" />
          {Object.keys(statesAndCities).map(stateName => (
            <Picker.Item key={stateName} label={stateName} value={stateName} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>{t('city')}</Text>
      <View style={[styles.pickerContainer, isWeb && styles.pickerContainerWeb]}>
        <Picker
          selectedValue={city}
          onValueChange={setCity}
          style={styles.picker}
          enabled={state !== ''}
        >
          <Picker.Item label={t('selectCity')} value="" />
          {state && statesAndCities[state]?.map(cityName => (
            <Picker.Item key={cityName} label={cityName} value={cityName} />
          ))}
        </Picker>
      </View>
      
      <Text style={styles.label}>{t('selectExams')}:</Text>
      <View style={[styles.examContainer, isWeb && styles.examContainerWeb]}>
        {availableExams.map(exam => (
          <TouchableOpacity 
            key={exam}
            style={[styles.examChip, examNames.includes(exam) && styles.examChipSelected]}
            onPress={() => toggleExam(exam)}
          >
            <Text style={[styles.examText, examNames.includes(exam) && styles.examTextSelected]}>
              {exam}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <TextInput 
        placeholder={t('password')} 
        placeholderTextColor="#9ca3af"
        value={password} 
        onChangeText={setPassword} 
        style={styles.input} 
        secureTextEntry 
      />

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>{t('signUp')}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.linkText}>{t('alreadyHaveAccount')}</Text>
      </TouchableOpacity>

      {showDatePicker && Platform.OS !== 'web' && (
        <DateTimePicker
          value={dob || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDob(selectedDate);
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'web' ? 60 : 100,
    paddingHorizontal: 24,
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1e3a8a',
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    width: '100%',
    marginBottom: 16,
    maxWidth: 420,
    color: '#1f2937',
  },
  dateText: {
    fontSize: 16,
    color: '#374151',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  examContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  examContainerWeb: {
    maxWidth: 420,
    alignSelf: 'center',
  },
  examChip: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 4,
  },
  examChipSelected: {
    backgroundColor: '#3b82f6',
  },
  examText: {
    color: '#374151',
    fontSize: 14,
  },
  examTextSelected: {
    color: '#ffffff',
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 10,
    width: '100%',
    maxWidth: 420,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  linkText: {
    color: '#2563eb',
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    marginBottom: 16,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  pickerContainerWeb: {
    maxWidth: 420,
    alignSelf: 'center',
  },
  picker: {
    height: 50,
    width: '100%',
    paddingHorizontal: 16,
  },
  webDateContainer: {
    position: 'relative',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    marginBottom: 16,
  },
  webDateInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingRight: 45,
    fontSize: 16,
    width: '100%',
    height: 48,
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
    cursor: 'pointer',
    WebkitAppearance: 'none',
    MozAppearance: 'textfield',
  },
  calendarIcon: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: 20,
    color: '#6b7280',
    cursor: 'pointer',
    zIndex: 1,
    userSelect: 'none',
  },
});
