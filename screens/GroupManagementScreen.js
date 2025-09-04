import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import config from '../utils/config';
import { useTheme } from '../context/ThemeContext';
import ThemeText from '../components/ThemeText'
import ThemeTextSecondary from '../components/ThemeTextSecondary';


const GroupManagementScreen = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [memberModalVisible, setMemberModalVisible] = useState(false);
  const [addMemberModalVisible, setAddMemberModalVisible] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupDetails, setGroupDetails] = useState(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [phoneNumbers, setPhoneNumbers] = useState(['']);
  const [newMemberPhones, setNewMemberPhones] = useState(['']);
  const {isDark, colors, toggleTheme} = useTheme();

  const deleteGroup = async (groupId) => {
    Alert.alert(
      t('confirmDelete'),
      t('confirmDeleteGroup'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${config.BASE_URL}/quiz/groups/${groupId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${user.token}`,
                  'Content-Type': 'application/json'
                }
              });

              if (response.ok) {
                Alert.alert(t('success'), t('groupDeletedSuccessfully'));
                fetchGroups();
              } else {
                Alert.alert(t('error'), t('failedToDeleteGroup'));
              }
            } catch (error) {
              Alert.alert(t('error'), t('networkError'));
            }
          }
        }
      ]
    );
  };

  const fetchGroupDetails = async (groupId) => {
    try {
      const response = await fetch(`${config.BASE_URL}/quiz/groups/${groupId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const details = await response.json();
        setGroupDetails(details);
        setSelectedGroup(details);
        setMemberModalVisible(true);
      } else {
        Alert.alert(t('error'), t('failedToFetchGroupDetails'));
      }
    } catch (error) {
      Alert.alert(t('error'), t('networkError'));
    }
  };

  const addMembersToGroup = async () => {
    if (!selectedGroup) return;

    const validPhoneNumbers = newMemberPhones
      .filter(phone => phone.trim() !== '')
      .map(phone => parseInt(phone.replace(/\D/g, '')))
      .filter(phone => !isNaN(phone) && phone > 0);

    if (validPhoneNumbers.length === 0) {
      Alert.alert(t('error'), t('pleaseEnterValidPhoneNumbers'));
      return;
    }

    try {
      const response = await fetch(`${config.BASE_URL}/quiz/groups/add-user/${selectedGroup.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(validPhoneNumbers)
      });

      if (response.ok) {
        Alert.alert(t('success'), t('membersAddedSuccessfully'));
        setAddMemberModalVisible(false);
        setNewMemberPhones(['']);
        fetchGroupDetails(selectedGroup.id);
        fetchGroups();
      } else {
        Alert.alert(t('error'), t('failedToAddMembers'));
      }
    } catch (error) {
      Alert.alert(t('error'), t('networkError'));
    }
  };

  const removeMemberFromGroup = async (phoneNumber) => {
    if (!selectedGroup) return;

    Alert.alert(
      t('confirmRemove'),
      t('confirmRemoveMember'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('remove'),
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${config.BASE_URL}/quiz/groups/remove-user/${selectedGroup.id}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${user.token}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify([phoneNumber])
              });

              if (response.ok) {
                Alert.alert(t('success'), t('memberRemovedSuccessfully'));
                fetchGroupDetails(selectedGroup.id);
                fetchGroups();
              } else {
                Alert.alert(t('error'), t('failedToRemoveMember'));
              }
            } catch (error) {
              Alert.alert(t('error'), t('networkError'));
            }
          }
        }
      ]
    );
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/quiz/groups/my`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const groupsData = await response.json();
        setGroups(groupsData);
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      Alert.alert(t('error'), t('pleaseEnterGroupName'));
      return;
    }

    // Filter out empty phone numbers and convert to numbers
    const validPhoneNumbers = phoneNumbers
      .filter(phone => phone.trim() !== '')
      .map(phone => parseInt(phone.replace(/\D/g, ''))) // Remove non-digits and convert to number
      .filter(phone => !isNaN(phone) && phone > 0);

    try {
      const response = await fetch(`${config.BASE_URL}/quiz/groups/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newGroupName,
          phone: validPhoneNumbers
        })
      });

      if (response.ok) {
        Alert.alert(t('success'), t('groupCreatedSuccessfully'));
        setModalVisible(false);
        setNewGroupName('');
        setPhoneNumbers(['']);
        fetchGroups();
      } else {
        Alert.alert(t('error'), t('failedToCreateGroup'));
      }
    } catch (error) {
      Alert.alert(t('error'), t('networkError'));
    }
  };

  const addPhoneNumberField = () => {
    setPhoneNumbers([...phoneNumbers, '']);
  };

  const removePhoneNumberField = (index) => {
    if (phoneNumbers.length > 1) {
      const newPhoneNumbers = phoneNumbers.filter((_, i) => i !== index);
      setPhoneNumbers(newPhoneNumbers);
    }
  };

  const updatePhoneNumber = (index, value) => {
    const newPhoneNumbers = [...phoneNumbers];
    newPhoneNumbers[index] = value;
    setPhoneNumbers(newPhoneNumbers);
  };

  const renderGroupItem = ({ item }) => (
    <View style={[styles.groupCard, {backgroundColor: colors.card}]}>
      <View style={styles.groupHeader}>
        <ThemeText style={styles.groupName}>{item.name}</ThemeText>
        <ThemeTextSecondary style={[styles.memberCount,{backgroundColor: colors.box} ]}>
          {item.phoneNumbers ? item.phoneNumbers.length : 0} {t('members')}
        </ThemeTextSecondary>
      </View>
      <View style={styles.groupInfo}>
        <Text style={styles.createdDate}>
          {t('created')}: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.groupActions}>
        <TouchableOpacity 
          style={[styles.actionButton, {backgroundColor: colors.box}]}
          onPress={() => fetchGroupDetails(item.id)}
        >
          <Ionicons name="people" size={16} color="#3b82f6" />
          <ThemeText style={styles.actionText}>{t('viewMembers')}</ThemeText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, {backgroundColor: colors.box}]}
          onPress={() => {
            setSelectedGroup(item);
            setAddMemberModalVisible(true);
          }}
        >
          <Ionicons name="person-add" size={16} color="#10b981" />
          <ThemeText style={styles.actionText}>{t('addMembers')}</ThemeText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteGroup(item.id)}
        >
          <Ionicons name="trash" size={16} color="#ef4444" />
          <Text style={[styles.actionText, styles.deleteText]}>{t('delete')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemeText style={styles.title}>{t('myGroups')}</ThemeText>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>{t('createGroup')}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
      ) : (
        <FlatList
          data={groups}
          renderItem={renderGroupItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ThemeText style={styles.emptyText}>{t('noGroupsFound')}</ThemeText>
              <ThemeText style={styles.emptySubtext}>{t('createFirstGroup')}</ThemeText>
            </View>
          }
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: colors.secondaryCard}]}>
            <ThemeText style={styles.modalTitle}>{t('createNewGroup')}</ThemeText>
            
            <TextInput
              style={[styles.input, {backgroundColor: colors.inputBox}]}
              placeholder={t('groupName')}
              value={newGroupName}
              onChangeText={setNewGroupName}
              placeholderTextColor= {colors.secondaryText}
            />
            
            <ThemeText style={styles.label}>{t('addMembers')}</ThemeText>
            {phoneNumbers.map((phone, index) => (
              <View key={index} style={[styles.phoneInputRow, {backgroundColor: colors.inputBox}]}>
                <TextInput
                  style={styles.phoneInput}
                  placeholder={t('enterPhoneNumber')}
                  value={phone}
                  onChangeText={(value) => updatePhoneNumber(index, value)}
                  keyboardType="phone-pad"
                  placeholderTextColor={colors.secondaryText}
                />
                {phoneNumbers.length > 1 && (
                  <TouchableOpacity 
                    onPress={() => removePhoneNumberField(index)} 
                    style={styles.removePhoneButton}
                  >
                    <Ionicons name="close-circle" size={24} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            
            <TouchableOpacity style={styles.addPhoneButton} onPress={addPhoneNumberField}>
              <Ionicons name="add-circle" size={20} color="#3b82f6" />
              <Text style={styles.addPhoneButtonText}>{t('addAnotherMember')}</Text>
            </TouchableOpacity>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  setNewGroupName('');
                  setPhoneNumbers(['']);
                }}
              >
                <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.createModalButton]}
                onPress={handleCreateGroup}
              >
                <Text style={styles.createModalButtonText}>{t('create')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Members Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={memberModalVisible}
        onRequestClose={() => setMemberModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: colors.secondaryCard}]}>
            <View style={styles.modalHeader}>
              <ThemeText style={styles.modalTitle}>
                {groupDetails?.name} - {t('members')}
              </ThemeText>
              <TouchableOpacity onPress={() => setMemberModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={groupDetails?.phoneNumbers || []}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <View style={[styles.memberItem, {backgroundColor: colors.inputBox}]}>
                  <View style={styles.memberInfo}>
                    <Ionicons name="person" size={20} color= {colors.secondaryText} />
                    <ThemeText style={styles.memberPhone}>{item}</ThemeText>
                  </View>
                  <TouchableOpacity 
                    style={styles.removeMemberButton}
                    onPress={() => removeMemberFromGroup(item)}
                  >
                    <Ionicons name="remove-circle" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              )}
              ListEmptyComponent={
                <ThemeText style={styles.emptyMembersText}>{t('noMembersInGroup')}</ThemeText>
              }
            />
            
            <TouchableOpacity 
              style={styles.addMemberButton}
              onPress={() => {
                setMemberModalVisible(false);
                setAddMemberModalVisible(true);
              }}
            >
              <Ionicons name="add" size={20} color="white" />
              <ThemeText style={styles.addMemberButtonText}>{t('addNewMembers')}</ThemeText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Members Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={addMemberModalVisible}
        onRequestClose={() => setAddMemberModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: colors.secondaryCard}]}>
            <ThemeText style={styles.modalTitle}>
              {t('addMembersTo')} {selectedGroup?.name}
            </ThemeText>
            
            <ThemeText style={styles.label}>{t('phoneNumbers')}</ThemeText>
            {newMemberPhones.map((phone, index) => (
              <View key={index} style={styles.phoneInputRow}>
                <TextInput
                  style={[styles.phoneInput, {backgroundColor: colors.inputBox}]}
                  placeholder={t('enterPhoneNumber')}
                  value={phone}
                  onChangeText={(value) => {
                    const newPhones = [...newMemberPhones];
                    newPhones[index] = value;
                    setNewMemberPhones(newPhones);
                  }}
                  keyboardType="phone-pad"
                  placeholderTextColor= {colors.secondaryText}
                />
                {newMemberPhones.length > 1 && (
                  <TouchableOpacity 
                    onPress={() => {
                      if (newMemberPhones.length > 1) {
                        setNewMemberPhones(newMemberPhones.filter((_, i) => i !== index));
                      }
                    }}
                    style={styles.removePhoneButton}
                  >
                    <Ionicons name="close-circle" size={24} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            
            <TouchableOpacity 
              style={styles.addPhoneButton} 
              onPress={() => setNewMemberPhones([...newMemberPhones, ''])}
            >
              <Ionicons name="add-circle" size={20} color="#3b82f6" />
              <Text style={styles.addPhoneButtonText}>{t('addAnotherNumber')}</Text>
            </TouchableOpacity>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setAddMemberModalVisible(false);
                  setNewMemberPhones(['']);
                }}
              >
                <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.createModalButton]}
                onPress={addMembersToGroup}
              >
                <Text style={styles.createModalButtonText}>{t('addMembers')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1,  
    padding: 16 
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 20 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold' 
  },
  createButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#3b82f6', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 8 
  },
  createButtonText: { 
    color: 'white', 
    marginLeft: 8, 
    fontWeight: '600' 
  },
  loadingContainer: { 
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: { 
    textAlign: 'center', 
    fontSize: 16, 
    color: '#6b7280' 
  },
  listContainer: {
    paddingBottom: 20
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100
  },
  emptyText: { 
    textAlign: 'center', 
    fontSize: 18, 
    fontWeight: '600',
    marginBottom: 8
  },
  emptySubtext: {
    textAlign: 'center',
    fontSize: 14,
    paddingHorizontal: 32
  },
  groupCard: {  
    borderRadius: 12, 
    padding: 16, 
    marginBottom: 12, 
    elevation: 2, 
    shadowColor: '#000', 
    shadowOpacity: 0.1, 
    shadowRadius: 4, 
    shadowOffset: { width: 0, height: 2 } 
  },
  groupHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginBottom: 8
  },
  groupName: { 
    fontSize: 18, 
    fontWeight: '600',
    flex: 1 
  },
  memberCount: { 
    fontSize: 14, 
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  groupDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    lineHeight: 20
  },
  groupActions: { 
    flexDirection: 'row', 
    gap: 8 
  },
  actionButton: { 
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8, 
    borderRadius: 6,
    flex: 1,
    justifyContent: 'center'
  },
  actionText: {
    fontSize: 14,
    marginLeft: 4,
    fontWeight: '500'
  },
  modalOverlay: { 
    flex: 1,  
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 20
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center'
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    marginBottom: 16,
    minHeight: 80,
    textAlignVertical: 'top'
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db'
  },
  createModalButton: {
    backgroundColor: '#3b82f6'
  },
  cancelButtonText: {
    color: '#6b7280',
    fontWeight: '600'
  },
  createModalButtonText: {
    color: 'white',
    fontWeight: '600'
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  phoneInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16
  },
  removePhoneButton: {
    marginLeft: 8
  },
  addPhoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    marginBottom: 16
  },
  addPhoneButtonText: {
    color: '#3b82f6',
    marginLeft: 4,
    fontWeight: '500'
  },
  groupInfo: {
    marginBottom: 12
  },
  createdDate: {
    fontSize: 12,
    color: '#9ca3af'
  },
  memberItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  memberPhone: {
    fontSize: 16,
    marginLeft: 8
  },
  removeMemberButton: {
    padding: 4
  },
  emptyMembersText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 16,
    padding: 20
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  addMemberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 16
  },
  addMemberButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8
  },
  deleteButton: {
    backgroundColor: '#fef2f2'
  },
  deleteText: {
    color: '#ef4444'
  }
});

export default GroupManagementScreen;



