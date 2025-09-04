import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Platform, Alert, Switch } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '@react-navigation/native';

const QUESTION_TYPES = ['MCQ_SINGLE', 'MCQ_MULTIPLE', 'SUBJECTIVE'];
const DIFFICULTY_LEVELS = ['EASY', 'MEDIUM', 'HARD'];

const CreateQuestionScreen = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigation = useNavigation();
  const [uploadMode, setUploadMode] = useState(false);
  const [questionFile, setQuestionFile] = useState(null);
  const [questions, setQuestions] = useState([
    {
      type: 'MCQ_SINGLE',
      prompt: '',
      tags: '',
      choices: [''],
      correctIndexes: [],
      subjectiveAnswer: '',
      difficulty: 'EASY',
      source: ''
    }
  ]);

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index][field] = value;
    setQuestions(updatedQuestions);
  };

  const addChoice = (qIndex) => {
    const updated = [...questions];
    updated[qIndex].choices.push('');
    setQuestions(updated);
  };

  const updateChoice = (qIndex, cIndex, value) => {
    const updated = [...questions];
    updated[qIndex].choices[cIndex] = value;
    setQuestions(updated);
  };

  const removeChoice = (qIndex, cIndex) => {
    const updated = [...questions];
    if (updated[qIndex].choices.length > 1) {
      updated[qIndex].choices.splice(cIndex, 1);
      // Update correct indexes
      updated[qIndex].correctIndexes = updated[qIndex].correctIndexes
        .filter(idx => idx !== cIndex)
        .map(idx => idx > cIndex ? idx - 1 : idx);
    }
    setQuestions(updated);
  };

  const toggleCorrectIndex = (qIndex, cIndex) => {
    const updated = [...questions];
    const correct = updated[qIndex].correctIndexes;
    const idx = correct.indexOf(cIndex);
    if (idx > -1) correct.splice(idx, 1);
    else correct.push(cIndex);
    setQuestions(updated);
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      type: 'MCQ_SINGLE',
      prompt: '',
      tags: '',
      choices: [''],
      correctIndexes: [],
      subjectiveAnswer: '',
      difficulty: 'EASY',
      source: ''
    }]);
  };

  const removeQuestion = (index) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const uploadQuestionFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setQuestionFile(file);
        Alert.alert('File Selected', `Selected: ${file.name}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select file');
      console.error('File picker error:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      if (uploadMode) {
        if (!questionFile) {
          Alert.alert(t('error'), t('pleaseSelectQuestionFile'));
          return;
        }

        const formData = new FormData();
        formData.append('file', {
          uri: questionFile.uri,
          type: questionFile.mimeType || 'text/plain',
          name: questionFile.name,
        });

        const response = await fetch(`http://192.168.29.34:8083/quizo/questions/question-file`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${user.token}`,
          },
          body: formData,
        });

        const responseText = await response.text();
        
        if (response.ok) {
          Alert.alert(t('success'), `File uploaded successfully: ${responseText}`);
          navigation.goBack();
        } else {
          Alert.alert(t('error'), `Upload failed (${response.status}): ${responseText}`);
        }
      } else {
        const response = await fetch(`http://192.168.29.34:8083/quizo/questions/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(questions.map(q => ({
            ...q,
            tags: q.tags.split(',').map(t => t.trim()),
          })))
        });
        
        if (response.ok) {
          Alert.alert(t('success'), t('questionsCreatedSuccessfully'));
          navigation.goBack();
        } else {
          Alert.alert(t('error'), t('failedToCreateQuestions'));
        }
      }
    } catch (error) {
      Alert.alert(t('error'), t('networkError'));
    }
  };

  const getQuestionTypeLabel = (type) => {
    switch(type) {
      case 'MCQ_SINGLE': return t('singleChoice');
      case 'MCQ_MULTIPLE': return t('multipleChoice');
      case 'SUBJECTIVE': return t('subjective');
      default: return type;
    }
  };

  const getDifficultyLabel = (difficulty) => {
    switch(difficulty) {
      case 'EASY': return t('easy');
      case 'MEDIUM': return t('medium');
      case 'HARD': return t('hard');
      default: return difficulty;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* Mode Toggle */}
      <View style={styles.modeToggleCard}>
        <View style={styles.modeToggleHeader}>
          <Ionicons name="options-outline" size={24} color="#6366f1" />
          <Text style={styles.modeToggleTitle}>{t('questionInputMode')}</Text>
        </View>
        <View style={styles.modeToggleContainer}>
          <View style={styles.modeOption}>
            <Text style={[styles.modeLabel, !uploadMode && styles.activeModeLabel]}>
              📝 {t('manualEntry')}
            </Text>
          </View>
          <Switch
            value={uploadMode}
            onValueChange={setUploadMode}
            trackColor={{ false: '#cbd5e0', true: '#667eea' }}
            thumbColor={uploadMode ? '#ffffff' : '#f7fafc'}
          />
          <View style={styles.modeOption}>
            <Text style={[styles.modeLabel, uploadMode && styles.activeModeLabel]}>
              📁 {t('fileUpload')}
            </Text>
          </View>
        </View>
        <Text style={styles.modeDescription}>
          {uploadMode 
            ? t('uploadFileContainingQuestions')
            : t('createQuestionsManually')
          }
        </Text>
      </View>

      {uploadMode ? (
        /* File Upload Mode */
        <View style={styles.fileUploadCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="cloud-upload-outline" size={24} color="#10b981" />
            <Text style={styles.sectionTitle}>{t('uploadQuestionFile')}</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.uploadButton}
            onPress={uploadQuestionFile}
          >
            <Ionicons 
              name={questionFile ? "document-text" : "cloud-upload"} 
              size={24} 
              color="white" 
            />
            <Text style={styles.uploadButtonText}>
              {questionFile ? questionFile.name : t('chooseQuestionFile')}
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.uploadHint}>
            {t('supportedFormats')}
          </Text>
          
          {questionFile && (
            <View style={styles.fileInfo}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.fileInfoText}>{t('fileReadyForUpload')}</Text>
            </View>
          )}
        </View>
      ) : (
        /* Manual Entry Mode */
        <>
          {questions.map((question, qIndex) => (
            <View key={qIndex} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>{t('question')} {qIndex + 1}</Text>
                {questions.length > 1 && (
                  <TouchableOpacity 
                    onPress={() => removeQuestion(qIndex)}
                    style={styles.removeButton}
                  >
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
              
              {/* Question Type */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>{t('questionType')}</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={question.type}
                    onValueChange={(value) => handleQuestionChange(qIndex, 'type', value)}
                    style={styles.picker}
                  >
                    {QUESTION_TYPES.map(type => (
                      <Picker.Item key={type} label={getQuestionTypeLabel(type)} value={type} />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Question Prompt */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>{t('questionPrompt')} *</Text>
                <TextInput
                  style={styles.textArea}
                  value={question.prompt}
                  onChangeText={(value) => handleQuestionChange(qIndex, 'prompt', value)}
                  placeholder={t('enterQuestionPrompt')}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Tags */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>{t('tags')} ({t('commaSeparated')})</Text>
                <TextInput
                  style={styles.input}
                  value={question.tags}
                  onChangeText={(value) => handleQuestionChange(qIndex, 'tags', value)}
                  placeholder={t('enterTags')}
                />
              </View>

              {/* Difficulty */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>{t('difficulty')}</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={question.difficulty}
                    onValueChange={(value) => handleQuestionChange(qIndex, 'difficulty', value)}
                    style={styles.picker}
                  >
                    {DIFFICULTY_LEVELS.map(level => (
                      <Picker.Item key={level} label={getDifficultyLabel(level)} value={level} />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Choices for MCQ */}
              {(question.type === 'MCQ_SINGLE' || question.type === 'MCQ_MULTIPLE') && (
                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>{t('choices')} *</Text>
                  {question.choices.map((choice, cIndex) => (
                    <View key={cIndex} style={styles.choiceRow}>
                      <TextInput
                        style={styles.choiceInput}
                        value={choice}
                        onChangeText={(value) => updateChoice(qIndex, cIndex, value)}
                        placeholder={`${t('choice')} ${cIndex + 1}`}
                      />
                      <TouchableOpacity
                        style={[
                          styles.correctButton, 
                          question.correctIndexes.includes(cIndex) && styles.correctButtonSelected
                        ]}
                        onPress={() => toggleCorrectIndex(qIndex, cIndex)}
                      >
                        <Ionicons 
                          name={question.correctIndexes.includes(cIndex) ? "checkmark-circle" : "ellipse-outline"} 
                          size={24} 
                          color={question.correctIndexes.includes(cIndex) ? "#10b981" : "#9ca3af"} 
                        />
                      </TouchableOpacity>
                      {question.choices.length > 1 && (
                        <TouchableOpacity
                          onPress={() => removeChoice(qIndex, cIndex)}
                          style={styles.removeChoiceButton}
                        >
                          <Ionicons name="close-circle" size={20} color="#ef4444" />
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
                  <TouchableOpacity style={styles.addChoiceButton} onPress={() => addChoice(qIndex)}>
                    <Ionicons name="add-circle-outline" size={20} color="#3b82f6" />
                    <Text style={styles.addChoiceText}>{t('addChoice')}</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Subjective Answer */}
              {question.type === 'SUBJECTIVE' && (
                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>{t('expectedAnswer')} *</Text>
                  <TextInput
                    style={styles.textArea}
                    value={question.subjectiveAnswer}
                    onChangeText={(value) => handleQuestionChange(qIndex, 'subjectiveAnswer', value)}
                    placeholder={t('enterExpectedAnswer')}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
              )}

              {/* Source */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>{t('source')} ({t('optional')})</Text>
                <TextInput
                  style={styles.input}
                  value={question.source}
                  onChangeText={(value) => handleQuestionChange(qIndex, 'source', value)}
                  placeholder={t('enterSource')}
                />
              </View>
            </View>
          ))}

          {/* Add Question Button */}
          <View style={styles.addQuestionContainer}>
            <TouchableOpacity style={styles.addQuestionButton} onPress={addQuestion}>
              <Ionicons name="add-circle" size={20} color="#6366f1" />
              <Text style={styles.addQuestionText}>{t('addAnotherQuestion')}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Submit Button */}
      <View style={styles.submitContainer}>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Ionicons name="checkmark-circle" size={20} color="white" />
          <Text style={styles.submitText}>
            {uploadMode ? t('uploadFile') : t('createQuestions')}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
  },
  placeholder: {
    width: 40,
  },
  modeToggleCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  modeToggleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modeToggleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginLeft: 8,
  },
  modeToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modeOption: {
    flex: 1,
  },
  modeLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    textAlign: 'center',
  },
  activeModeLabel: {
    color: '#1e40af',
    fontWeight: '600',
  },
  modeDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  fileUploadCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginLeft: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  uploadHint: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  fileInfoText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '500',
  },
  questionCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  questionNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e40af',
  },
  removeButton: {
    padding: 8,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    minHeight: 100,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#f9fafb',
  },
  picker: {
    height: 50,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  choiceInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    marginRight: 12,
  },
  correctButton: {
    padding: 4,
    marginRight: 8,
  },
  removeChoiceButton: {
    padding: 4,
  },
  addChoiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderStyle: 'dashed',
  },
  addChoiceText: {
    marginLeft: 8,
    color: '#3b82f6',
    fontWeight: '500',
  },
  addQuestionContainer: {
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  addQuestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#bfdbfe',
    borderStyle: 'dashed',
    gap: 8,
  },
  addQuestionText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '600',
  },
  submitContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 20,
  },
};

export default CreateQuestionScreen;
