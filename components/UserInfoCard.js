import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, TextInput, Modal, Alert, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../context/AuthContext';
import config from '../utils/config';
import { useTheme } from '../context/ThemeContext';
import ThemeText from '../components/ThemeText'
import ThemeTextSecondary from '../components/ThemeTextSecondary';

const UserInfoCard = ({ user, onUserUpdate }) => {
  const { user: authUser } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);
  const [editedUser, setEditedUser] = useState({
    name: '',
    username: '',
    dob: null,
    email: '',
    phone: '',
    examNames: [],
    city: '',
    profileImage: null
  });
  const { isDark, colors, toggleTheme } = useTheme();

  useEffect(() => {
    if (user) {
      setEditedUser({
        name: user?.name || '',
        username: user?.username || '',
        dob: user?.dob ? new Date(user.dob) : null,
        email: user?.email || '',
        phone: user?.phone?.toString() || '',
        examNames: user?.examNames || [],
        city: user?.city || '',
        profileImage: user?.profileImage || null
      });
    }
  }, [user]);

  const [showDatePicker, setShowDatePicker] = useState(false);

  const availableExams = ['JEE', 'NEET', 'GATE', 'CAT', 'UPSC', 'SSC', 'Banking'];

  const toggleExam = (exam) => {
    setEditedUser(prev => ({
      ...prev,
      examNames: (prev.examNames || []).includes(exam) 
        ? (prev.examNames || []).filter(e => e !== exam)
        : [...(prev.examNames || []), exam]
    }));
  };

  const formatDateForAPI = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSave = async () => {
    try {
      const token = authUser?.token || user?.token;
      console.log('Token being sent:', token); // Debug log
      
      if (!token) {
        Alert.alert('Error', 'Authentication token not found. Please login again.');
        return;
      }
      
      const response = await fetch(`${config.BASE_URL}/user/update/data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: editedUser.name,
          username: editedUser.username,
          dob: formatDateForAPI(editedUser.dob),
          email: editedUser.email,
          phone: parseInt(editedUser.phone),
          examNames: editedUser.examNames,
          city: editedUser.city
        })
      });

      if (response.ok) {
        Alert.alert('Success', 'Profile updated successfully!');
        setShowEditModal(false);
        // Trigger refresh in parent component
        if (onUserUpdate) {
          onUserUpdate();
        }
      } else {
        const errorText = await response.text();
        Alert.alert('Error', `Failed to update profile: ${errorText}`);
      }
    } catch (error) {
      console.error('Update error:', error);
      Alert.alert('Error', 'Network error occurred');
    }
  };

  return (
    <>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: user?.profileImage || 'https://via.placeholder.com/100' }} style={styles.avatar} />
          <View style={styles.onlineIndicator} />
        </View>
        <View style={styles.userInfo}>
          <ThemeText style={styles.name}>{user?.name || user?.username || 'User'}</ThemeText>
          <ThemeTextSecondary style={styles.email}>{user?.email || 'No email'}</ThemeTextSecondary>
          <ThemeTextSecondary style={styles.phone}>📱 {user?.phone || 'No phone'}</ThemeTextSecondary>
          <ThemeTextSecondary style={styles.infoText}>🎂 DOB: {user?.dob ? new Date(user.dob).toDateString() : 'Not provided'}</ThemeTextSecondary>
          <ThemeTextSecondary style={styles.infoText}>📅 Joined: {user?.joinedAt ? new Date(user.joinedAt).toDateString() : 'Unknown'}</ThemeTextSecondary>
          <ThemeTextSecondary style={styles.infoText}>📍 {user?.city || 'No location'}</ThemeTextSecondary>
          {user?.examNames?.length > 0 && (
            <ThemeTextSecondary style={styles.infoText}>📚 Exams: {user.examNames.join(', ')}</ThemeTextSecondary>
          )}
          {user?.bio && <Text style={styles.bio}>{user.bio}</Text>}
        </View>
        <TouchableOpacity style={styles.editButton} onPress={() => setShowEditModal(true)}>
          <Text style={styles.editButtonText}>✏️</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showEditModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView 
              contentContainerStyle={styles.scrollContainer}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={editedUser.name}
                  onChangeText={(text) => setEditedUser({...editedUser, name: text})}
                  placeholder="Enter your name"
                  placeholderTextColor="#9ca3af"
                />

                <Text style={styles.inputLabel}>Username</Text>
                <TextInput
                  style={styles.input}
                  value={editedUser.username}
                  onChangeText={(text) => setEditedUser({...editedUser, username: text})}
                  placeholder="Enter username"
                  placeholderTextColor="#9ca3af"
                />

                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={editedUser.email}
                  onChangeText={(text) => setEditedUser({...editedUser, email: text})}
                  placeholder="Enter email"
                  placeholderTextColor="#9ca3af"
                  keyboardType="email-address"
                />

                <Text style={styles.inputLabel}>Phone</Text>
                <TextInput
                  style={styles.input}
                  value={editedUser.phone}
                  onChangeText={(text) => setEditedUser({...editedUser, phone: text})}
                  placeholder="Enter phone number"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                />

                <Text style={styles.inputLabel}>Date of Birth</Text>
                <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
                  <Text>{editedUser.dob && editedUser.dob instanceof Date ? editedUser.dob.toDateString() : 'Select Date'}</Text>
                </TouchableOpacity>

                {showDatePicker && (
                  <DateTimePicker
                    value={editedUser.dob || new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) setEditedUser({...editedUser, dob: selectedDate});
                    }}
                  />
                )}

                <Text style={styles.inputLabel}>City</Text>
                <TextInput
                  style={styles.input}
                  value={editedUser.city}
                  onChangeText={(text) => setEditedUser({...editedUser, city: text})}
                  placeholder="Enter city"
                  placeholderTextColor="#9ca3af"
                />

                <Text style={styles.inputLabel}>Select Exams:</Text>
                <View style={styles.examContainer}>
                  {availableExams.map(exam => (
                    <TouchableOpacity 
                      key={exam}
                      style={[styles.examChip, (editedUser.examNames || []).includes(exam) && styles.examChipSelected]}
                      onPress={() => toggleExam(exam)}
                    >
                      <Text style={[styles.examText, (editedUser.examNames || []).includes(exam) && styles.examTextSelected]}>
                        {exam}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.cancelButton} onPress={() => setShowEditModal(false)}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Text style={styles.saveButtonText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 20,
    elevation: 6,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    position: 'relative',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#e0e7ff',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  email: {
    fontSize: 12,
    marginBottom: 4,
    fontWeight: '500',
  },
  phone: {
    fontSize: 12,
    marginBottom: 4,
    fontWeight: '500',
  },
  infoText: {
    fontSize: 11,
    marginBottom: 2,
    fontWeight: '400',
  },
  bio: {
    color: '#4b5563',
    fontSize: 11,
    marginTop: 6,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  editButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#3b82f6',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  editButtonText: {
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 50,
    paddingBottom: 50,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    minHeight: 600,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    backgroundColor: '#f9fafb',
    color: '#1f2937',
  },
  bioInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontWeight: '600',
    fontSize: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 12,
  },
  examContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  examChip: {
    backgroundColor: '#e0e7ff',
    padding: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  examChipSelected: {
    backgroundColor: '#3b82f6',
  },
  examText: {
    color: '#1f2937',
  },
  examTextSelected: {
    color: '#ffffff',
  },
});

export default UserInfoCard;
