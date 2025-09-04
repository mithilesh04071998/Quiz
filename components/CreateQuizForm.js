import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Platform,
  Alert,
  Dimensions,
  StyleSheet,
  KeyboardAvoidingView
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import { useLanguage } from '../context/LanguageContext';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import ThemeText from './ThemeText';
import ThemeTextSecondary from './ThemeTextSecondary';

const { width, height } = Dimensions.get('window');

const CreateQuizForm = ({ availableTags = [], groups = [], onSubmit, initialData = null, isEditing = false }) => {
  const { t } = useLanguage();
  
  // State variables
  const [quizType, setQuizType] = useState('Individual');
  const [language, setLanguage] = useState('hi');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState(['']);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customTopic, setCustomTopic] = useState('');
  const [groupId, setGroupId] = useState(null);
  const [inviteCode, setInviteCode] = useState('');
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [singleChoiceCount, setSingleChoiceCount] = useState(0);
  const [multiChoiceCount, setMultiChoiceCount] = useState(0);
  const [correctMarks, setCorrectMarks] = useState(1);
  const [wrongMarks, setWrongMarks] = useState(0);
  const [insertOwnQuestions, setInsertOwnQuestions] = useState(false);
  const [questionFile, setQuestionFile] = useState(null);
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  
  // Chat mode state
  const [isChatMode, setIsChatMode] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [chatData, setChatData] = useState({});
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editInput, setEditInput] = useState('');
  
  // Duration state for form
  const [duration, setDuration] = useState(60);
  
  // Chat scroll ref
  const chatScrollRef = useRef(null);
  const {colors} = useTheme();

  // Initialize duration from initialData if editing
  useEffect(() => {
    if (initialData && initialData.duration) {
      setDuration(initialData.duration);
    }
  }, [initialData]);

  // Chat questions sequence
  const chatQuestions = [
    { 
      id: 'quizType', 
      question: t('whichQuizType'), 
      type: 'options', 
      options: [t('individual'), t('public'), t('privateGroup')],
      description: t('chooseAccessLevel')
    },
    { 
      id: 'language', 
      question: t('quizLanguage'), 
      type: 'options',
      options: [t('hindi'), t('english')],
      description: t('yourLanguageForQuiz')
    },
    { 
      id: 'title', 
      question: t('whatQuizName'), 
      type: 'text',
      description: t('enterDescriptiveTitle')
    },
    { 
      id: 'description', 
      question: t('describeQuizBriefly'), 
      type: 'text',
      description: t('whatIsQuizAbout')
    },
    { 
      id: 'instructions', 
      question: t('anySpecificInstructions'), 
      type: 'text',
      description: t('howShouldParticipantsApproachMultiple'),
      optional: true
    },
    { 
      id: 'topics', 
      question: t('selectTopicsForQuiz'), 
      type: 'topics',
      description: t('chooseFromAvailableTopics'),
      availableTopics: predefinedTopics
    },
    { 
      id: 'singleChoice', 
      question: t('howManySingleChoice'), 
      type: 'number',
      description: t('questionsWithOneCorrectAnswer'),
      min: 0,
      max: 150
    },
    { 
      id: 'multiChoice', 
      question: t('howManyMultipleChoice'), 
      type: 'number',
      description: t('questionsWithMultipleCorrectAnswers'),
      min: 0,
      max: 150
    },
    { 
      id: 'correctMarks', 
      question: t('correctMarks'), 
      type: 'number',
      description: t('correctQuestionMarks'),
      default: 1
    },
    { 
      id: 'wrongMarks', 
      question: t('wrongMarks'), 
      type: 'number',
      description: t('wrongQuestionMarks'),
      default: 0
    },
    { 
      id: 'duration', 
      question: t('whatShouldBeDuration'), 
      type: 'number',
      description: t('howLongShouldParticipantsHave'),
      min: 5,
      max: 300,
      default: 60
    },
    { 
      id: 'startTime', 
      question: t('whenShouldQuizStart'), 
      type: 'datetime',
      description: t('enterStartDateAndTime'),
      default: new Date()
    },
    { 
      id: 'endTime', 
      question: t('whenShouldQuizEnd'), 
      type: 'datetime',
      description: t('enterEndDateAndTime'),
      default: new Date(Date.now() + 60 * 60 * 1000)
    }
  ];

  // Conditional questions based on quiz type
  const getConditionalQuestions = () => {
    const baseQuestions = chatQuestions.filter(q => !['inviteCode', 'groupId'].includes(q.id));
    
    if (chatData.quizType === 'Public') {
      baseQuestions.splice(5, 0, {
        id: 'inviteCode',
        question: t('enterInviteCodeForQuiz'),
        type: 'text',
        description: t('codeRequiredToAccess')
      });
    } else if (chatData.quizType === 'Private Group') {
      baseQuestions.splice(5, 0, {
        id: 'groupId',
        question: t('selectGroupForQuiz'),
        type: 'groupSelection',
        description: t('chooseWhichGroupCanAccess'),
        groups: groups
      });
    }
    
    // Ensure we always return a valid array
    return baseQuestions || [];
  };

  const selectGroup = (selectedGroupId) => {
    setGroupId(selectedGroupId);
    setShowGroupDropdown(false);
  };

  const getSelectedGroupName = () => {
    const selectedGroup = groups.find(group => group.id === groupId);
    return selectedGroup ? selectedGroup.name : '';
  };

  // Date/time states
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(Date.now() + 60 * 60 * 1000));
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  
  // Chat datetime picker states
  const [chatDatePickerActive, setChatDatePickerActive] = useState(false);
  const [chatTimePickerActive, setChatTimePickerActive] = useState(false);
  const [activeChatQuestionId, setActiveChatQuestionId] = useState(null);

  const predefinedTopics = availableTags.length > 0 ? availableTags : ['Java', 'React', 'JavaScript', 'Python', 'Node.js', 'SQL', 'HTML', 'CSS', 'MongoDB', 'Express'];

  const calculateDuration = () => {
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffMinutes = Math.max(0, Math.floor(diffMs / (1000 * 60)));
    return diffMinutes;
  };

  const durationMinutes = calculateDuration();

  useEffect(() => {
    if (endDate <= startDate) {
      setEndDate(new Date(startDate.getTime() + 60 * 60 * 1000));
    }
  }, [startDate]);

  // Auto-adjust duration when start/end times change
  useEffect(() => {
    const maxDuration = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60));
    if (duration > maxDuration) {
      setDuration(maxDuration);
    }
  }, [startDate, endDate, duration]);

  // Auto-scroll chat to bottom when messages change
  useEffect(() => {
    if (isChatMode && chatScrollRef.current) {
      setTimeout(() => {
        chatScrollRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chatMessages, isChatMode]);

  const toggleTopic = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleCustomTopicAdd = () => {
    if (customTopic.trim() && !selectedTags.includes(customTopic.trim())) {
      setSelectedTags([...selectedTags, customTopic.trim()]);
      setCustomTopic('');
    }
  };

  // Chat mode functions
  const startEditingMessage = (messageId, currentText) => {
    setEditingMessageId(messageId);
    setEditInput(currentText);
  };

  const saveEditedMessage = (messageId) => {
    setChatMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, text: editInput } : msg
    ));
    
    // Update chat data if it was a user message with quiz data
    const message = chatMessages.find(msg => msg.id === messageId);
    if (message && message.type === 'user' && message.questionId) {
      updateChatDataFromMessage(message.questionId, editInput);
    }
    
    setEditingMessageId(null);
    setEditInput('');
  };

  const cancelEditing = () => {
    setEditingMessageId(null);
    setEditInput('');
  };

  const updateChatDataFromMessage = (questionId, newValue) => {
    const question = getConditionalQuestions().find(q => q.id === questionId);
    if (!question) return;

    let processedValue = newValue;
    if (question.type === 'number') {
      processedValue = parseInt(newValue) || 0;
    } else if (question.type === 'topics') {
      processedValue = newValue.split(',').map(t => t.trim()).filter(t => t);
    } else if (question.type === 'datetime') {
      processedValue = new Date(newValue);
    } else if (question.type === 'text' && question.id === 'instructions') {
      if (newValue.includes(',')) {
        processedValue = newValue.split(',').map(inst => inst.trim()).filter(inst => inst);
      } else {
        processedValue = [newValue.trim()];
      }
    }

    setChatData(prev => ({ ...prev, [questionId]: processedValue }));
  };

  const generateMessageId = () => `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const syncFormToChat = () => {
    const formData = {
      quizType: quizType,
      language: language,
      title: title,
      description: description,
      instructions: instructions.filter(inst => inst.trim() !== ''),
      topics: selectedTags,
      singleChoice: singleChoiceCount,
      multiChoice: multiChoiceCount,
      correctMarks: correctMarks,
      wrongMarks: wrongMarks,
      duration: duration,
      startTime: startDate,
      endTime: endDate,
      inviteCode: inviteCode,
      groupId: groupId
    };
    setChatData(formData);
    
    // Find the first missing question or start from the beginning if no data
    let questionIndex = 0;
    const questions = getConditionalQuestions();
    
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      if (!question) continue;
      
      const answer = formData[question.id];
      
      // For quizType, only consider it filled if user explicitly changed it from default
      if (question.id === 'quizType') {
        // Always start with quiz type question to let user confirm their choice
        questionIndex = i;
        break;
      }
      
      // For other fields, check if they have meaningful values
      if (!answer || answer === '' || answer === null || 
          (Array.isArray(answer) && answer.length === 0) ||
          (question.type === 'number' && answer === 0)) {
        questionIndex = i;
        break;
      }
    }
    
    setCurrentQuestion(questionIndex);
    
    // Rebuild chat messages based on existing data
    const messages = [{ 
      id: generateMessageId(),
      type: 'bot', 
      text: t('hiHelpCreateQuizContinue'),
      timestamp: new Date()
    }];
    
    // Add all completed questions and answers
    for (let i = 0; i < questionIndex; i++) {
      const question = questions[i];
      if (!question) continue;
      
      const answer = formData[question.id];
      if (answer !== undefined && answer !== '' && answer !== null && 
          !(Array.isArray(answer) && answer.length === 0) &&
          !(question.type === 'number' && answer === 0)) {
        
        // Add bot question
        messages.push({ 
          id: generateMessageId(),
          type: 'bot', 
          text: question.question,
          timestamp: new Date()
        });
        
        // Add user answer
        let displayAnswer = '';
        if (Array.isArray(answer)) {
          displayAnswer = answer.join(', ');
        } else if (question.type === 'datetime') {
          displayAnswer = answer.toLocaleString();
        } else {
          displayAnswer = answer.toString();
        }
        
        messages.push({ 
          id: generateMessageId(),
          type: 'user', 
          text: displayAnswer,
          questionId: question.id,
          timestamp: new Date()
        });
      }
    }
    
    // Add current question if there is one
    if (questionIndex < questions.length) {
      const currentQ = questions[questionIndex];
      if (currentQ) {
        messages.push({ 
          id: generateMessageId(),
          type: 'bot', 
          text: currentQ.question,
          timestamp: new Date()
        });
      }
    }
    
    setChatMessages(messages);
  };

  const syncChatToForm = () => {
    if (chatData.language) setLanguage(chatData.language);
    if (chatData.title) setTitle(chatData.title);
    if (chatData.description) setDescription(chatData.description);
    if (chatData.instructions) {
      // Handle instructions as a list
      if (Array.isArray(chatData.instructions)) {
        setInstructions(chatData.instructions);
      } else {
        setInstructions([chatData.instructions]);
      }
    }
    if (chatData.topics) setSelectedTags(chatData.topics);
    if (chatData.quizType) setQuizType(chatData.quizType);
    if (chatData.singleChoice) setSingleChoiceCount(chatData.singleChoice);
    if (chatData.multiChoice) setMultiChoiceCount(chatData.multiChoice);
    if (chatData.duration) setDuration(chatData.duration);
    if (chatData.startTime) setStartDate(chatData.startTime);
    if (chatData.endTime) setEndDate(chatData.endTime);
    if (chatData.inviteCode) setInviteCode(chatData.inviteCode);
    if (chatData.groupId) setGroupId(chatData.groupId);
  };

  const toggleChatMode = () => {
    if (!isChatMode) {
      // Switching to chat mode - sync form data to chat
      syncFormToChat();
      // Scroll to bottom after switching to chat
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollToEnd({ animated: true });
        }
      }, 300);
    } else {
      // Switching to form mode - sync chat data to form
      syncChatToForm();
    }
    setIsChatMode(!isChatMode);
  };

  const handleChatInput = (input) => {
    const currentQ = getConditionalQuestions()[currentQuestion];
    if (!currentQ || currentQuestion === undefined || currentQuestion < 0) return;

    // Add user message with ID and question reference
    const userMessage = { 
      id: generateMessageId(),
      type: 'user', 
      text: input,
      questionId: currentQ.id,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);

    // Scroll to bottom after adding message
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollToEnd({ animated: true });
      }
    }, 100);

    // Process the answer
    let processedValue = input;
    if (currentQ.type === 'number') {
      processedValue = parseInt(input) || 0;
    } else if (currentQ.type === 'topics') {
      processedValue = input.split(',').map(t => t.trim()).filter(t => t);
    } else if (currentQ.type === 'datetime') {
      // For datetime, we'll handle this specially with date pickers
      processedValue = new Date(input);
    } else if (currentQ.type === 'text' && currentQ.id === 'instructions') {
      // Handle instructions as a list - support multiple instructions
      if (input.includes(',')) {
        // Multiple instructions separated by commas
        processedValue = input.split(',').map(inst => inst.trim()).filter(inst => inst);
      } else {
        // Single instruction - add to existing array or create new
        const existingInstructions = chatData.instructions || [];
        if (input.trim()) {
          processedValue = [...existingInstructions, input.trim()];
        } else {
          processedValue = existingInstructions;
        }
      }
    }

    // Store the answer
    setChatData(prev => ({ ...prev, [currentQ.id]: processedValue }));

    // For instructions, don't move to next question automatically
    // Let user add multiple instructions or skip
    if (currentQ.type === 'text' && currentQ.id === 'instructions') {
      // Stay on instructions question, just clear input
      setChatInput('');
      return;
    }

    // Add bot response for non-instruction questions
    let botResponse = '';
    const questions = getConditionalQuestions();
    if (currentQuestion < questions.length - 1) {
      const nextQuestion = questions[currentQuestion + 1];
      if (nextQuestion) {
        botResponse = nextQuestion.question;
      }
    } else {
      botResponse = t('greatAllInformationNeeded');
    }

    const botMessage = { 
      id: generateMessageId(),
      type: 'bot', 
      text: botResponse,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, botMessage]);

    // Move to next question
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }

    setChatInput('');
  };

  // Handle datetime selection in chat
  const handleDateTimeSelection = (questionId, date) => {
    setChatData(prev => ({ ...prev, [questionId]: date }));
    
    // Add user message showing the selected date
    const userMessage = { 
      id: generateMessageId(),
      type: 'user', 
      text: date.toLocaleString(),
      questionId: questionId,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);

    // Move to next question
    const questions = getConditionalQuestions();
    if (currentQuestion < questions.length - 1) {
      const nextQuestion = questions[currentQuestion + 1];
      if (nextQuestion) {
        const botMessage = { 
          id: generateMessageId(),
          type: 'bot', 
          text: nextQuestion.question,
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, botMessage]);
        setCurrentQuestion(prev => prev + 1);
      }
    } else {
      const botMessage = { 
        id: generateMessageId(),
        type: 'bot', 
        text: t('greatAllInformationNeeded'),
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, botMessage]);
    }
  };

  const createQuizFromChat = () => {
    // Convert chat data to form data format
    const formData = {
      title: chatData.title || '',
      description: chatData.description || '',
      instructions: chatData.instructions ? 
        (Array.isArray(chatData.instructions) ? chatData.instructions : [chatData.instructions]) : 
        [''],
      topics: chatData.topics || [],
      type: chatData.quizType || 'Individual',
      language: chatData.language || 'hi',
      singleChoiceCount: chatData.singleChoice || 0,
      multiChoiceCount: chatData.multiChoice || 0,
      correctMarks: chatData.correctMarks || 1,
      wrongMarks: chatData.wrongMarks || 0,
      durationSeconds: (chatData.duration || 60) * 60,
      duration: chatData.duration || 60, // Add duration in minutes
      startTime: chatData.startTime || new Date(),
      endTime: chatData.endTime || new Date(Date.now() + (chatData.duration || 60) * 60 * 1000),
      totalQuestions: (chatData.singleChoice || 0) + (chatData.multiChoice || 0),
      inviteCode: chatData.quizType === 'Public' ? chatData.inviteCode : null,
      groupId: chatData.quizType === 'Private Group' ? chatData.groupId : null,
      accessType: chatData.quizType === 'Public' ? 'PUBLIC' : chatData.quizType === 'Private Group' ? 'PRIVATE_GROUP' : 'INDIVIDUAL',
      insertOwnQuestions: false,
      questionFile: null
    };

    onSubmit(formData);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString();
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Web date/time input handlers
  const handleWebDateTimeChange = (type, field, value) => {
    if (Platform.OS === 'web') {
      const newDate = type === 'start' ? new Date(startDate) : new Date(endDate);
      
      if (field === 'date') {
        const inputDate = new Date(value);
        newDate.setFullYear(inputDate.getFullYear());
        newDate.setMonth(inputDate.getMonth());
        newDate.setDate(inputDate.getDate());
      } else if (field === 'time') {
        const [hours, minutes] = value.split(':');
        newDate.setHours(parseInt(hours));
        newDate.setMinutes(parseInt(minutes));
      }
      
      if (type === 'start') {
        setStartDate(newDate);
      } else {
        setEndDate(newDate);
      }
    }
  };

  // File upload handler
  const uploadFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        Alert.alert('File Selected', `Selected: ${file.name}`);
        console.log('File selected:', file);
      } else {
        Alert.alert('Info', 'File selection cancelled');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select file');
      console.error('File picker error:', error);
    }
  };

  const onStartDateChange = (event, selectedDate) => {
    setShowStartDatePicker(false);
    if (selectedDate) {
      const newStartDate = new Date(startDate);
      newStartDate.setFullYear(selectedDate.getFullYear());
      newStartDate.setMonth(selectedDate.getMonth());
      newStartDate.setDate(selectedDate.getDate());
      setStartDate(newStartDate);
    }
  };

  const onStartTimeChange = (event, selectedTime) => {
    setShowStartTimePicker(false);
    if (selectedTime) {
      const newStartDate = new Date(startDate);
      newStartDate.setHours(selectedTime.getHours());
      newStartDate.setMinutes(selectedTime.getMinutes());
      setStartDate(newStartDate);
    }
  };

  const onEndDateChange = (event, selectedDate) => {
    setShowEndDatePicker(false);
    if (selectedDate) {
      const newEndDate = new Date(endDate);
      newEndDate.setFullYear(selectedDate.getFullYear());
      newEndDate.setMonth(selectedDate.getMonth());
      newEndDate.setDate(selectedDate.getDate());
      setEndDate(newEndDate);
    }
  };

  const onEndTimeChange = (event, selectedTime) => {
    setShowEndTimePicker(false);
    if (selectedTime) {
      const newEndDate = new Date(endDate);
      newEndDate.setHours(selectedTime.getHours());
      newEndDate.setMinutes(selectedTime.getMinutes());
      setEndDate(newEndDate);
    }
  };

  // Chat datetime picker handlers
  const onChatDateChange = (event, selectedDate) => {
    setChatDatePickerActive(false);
    if (selectedDate && activeChatQuestionId) {
      const currentDate = chatData[activeChatQuestionId] || new Date();
      const newDate = new Date(selectedDate);
      newDate.setHours(currentDate.getHours());
      newDate.setMinutes(currentDate.getMinutes());
      handleDateTimeSelection(activeChatQuestionId, newDate);
      setActiveChatQuestionId(null);
    }
  };

  const onChatTimeChange = (event, selectedTime) => {
    setChatTimePickerActive(false);
    if (selectedTime && activeChatQuestionId) {
      const currentDate = chatData[activeChatQuestionId] || new Date();
      const newDate = new Date(currentDate);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      handleDateTimeSelection(activeChatQuestionId, newDate);
      setActiveChatQuestionId(null);
    }
  };

  const addInstruction = () => {
    setInstructions([...instructions, '']);
  };

  const updateInstruction = (index, value) => {
    const updated = [...instructions];
    updated[index] = value;
    setInstructions(updated);
  };

  const removeInstruction = (index) => {
    if (instructions.length > 1) {
      setInstructions(instructions.filter((_, i) => i !== index));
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

  // Calculate total questions automatically
  useEffect(() => {
    const calculatedTotal = singleChoiceCount + multiChoiceCount;
    setTotalQuestions(calculatedTotal);
  }, [singleChoiceCount, multiChoiceCount]);

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert(t('error'), t('pleaseEnterTitle'));
      return;
    }

    if (!insertOwnQuestions && selectedTags.length === 0) {
      Alert.alert(t('error'), t('pleaseSelectTopic'));
      return;
    }

    const formData = {
      language: language,
      title,
      description,
      instructions: instructions.filter(inst => inst.trim() !== ''),
      topics: insertOwnQuestions ? [] : selectedTags,
      inviteCode: quizType === 'Public' ? inviteCode : null,
      groupId: quizType === 'Private Group' ? groupId : null,
      totalQuestions,
      singleChoiceCount,
      multiChoiceCount,
      correctMarks,
      wrongMarks,
      durationSeconds: duration * 60,
      duration: duration,
      startTime: startDate,
      endTime: endDate,
      accessType: quizType === 'Public' ? 'PUBLIC' : quizType === 'Private Group' ? 'PRIVATE_GROUP' : 'INDIVIDUAL',
      insertOwnQuestions,
      questionFile
    };
    
    if (onSubmit) {
      onSubmit(formData);
    } else {
      console.log('Quiz Form Data:', formData);
    }
  };



  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Chat Mode Toggle */}
      <View style={[styles.chatToggleContainer, {backgroundColor: colors.card}]}>
        <TouchableOpacity 
          style={[styles.chatToggleButton, {backgroundColor: colors.box}, isChatMode && styles.chatToggleButtonActive]} 
          onPress={toggleChatMode}
        >
          <Ionicons 
            name={isChatMode ? "chatbubbles" : "chatbubble-outline"} 
            size={20} 
            color={isChatMode ? "white" : "#667eea"} 
          />
          <ThemeText style={[styles.chatToggleText, isChatMode && styles.chatToggleTextActive]}>
            {isChatMode ? t('switchToForm') : t('chatToCreateQuiz')}
          </ThemeText>
        </TouchableOpacity>
      </View>

      {isChatMode ? (
        /* Chat Interface */
        <ScrollView 
          style={styles.chatContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.chatContainerContent}
        >
          {/* Chat History Header */}
          <View style={[styles.chatHistoryHeader, {backgroundColor: colors.card}]}>
            <ThemeText style={styles.chatHistoryTitle}>{t('chatHistory')}</ThemeText>
            <ThemeTextSecondary style={styles.chatHistorySubtitle}>
              {t('totalMessages')}: {chatMessages.length} | {t('currentQuestion')}: {currentQuestion + 1}/{getConditionalQuestions().length}
            </ThemeTextSecondary>
          </View>
          
          {/* Quiz Data Summary */}
          {Object.keys(chatData).length > 0 && (
            <View style={[styles.quizDataSummary, {backgroundColor: colors.card}]}>
              <ThemeText style={styles.quizDataTitle}>{t('currentQuizData')}:</ThemeText>
              <View style={styles.quizDataGrid}>
                {chatData.title && (
                  <View style={[styles.quizDataItem, {backgroundColor: colors.box}]}>
                    <ThemeText style={styles.quizDataLabel}>{t('title')}:</ThemeText>
                    <ThemeTextSecondary style={styles.quizDataValue}>{chatData.title}</ThemeTextSecondary>
                  </View>
                )}
                {chatData.quizType && (
                  <View style={styles.quizDataItem}>
                    <ThemeText style={styles.quizDataLabel}>{t('quizType')}:</ThemeText>
                    <ThemeTextSecondary style={styles.quizDataValue}>{chatData.quizType}</ThemeTextSecondary>
                  </View>
                )}
                {chatData.language && (
                  <View style={styles.quizDataItem}>
                    <ThemeText style={styles.quizDataLabel}>{t('language')}:</ThemeText>
                    <ThemeTextSecondary style={styles.quizDataValue}>{chatData.language}</ThemeTextSecondary>
                  </View>
                )}
                {chatData.topics && Array.isArray(chatData.topics) && chatData.topics.length > 0 && (
                  <View style={styles.quizDataItem}>
                    <ThemeText style={styles.quizDataLabel}>{t('topics')}:</ThemeText>
                    <ThemeTextSecondary style={styles.quizDataValue}>{chatData.topics.join(', ')}</ThemeTextSecondary>
                  </View>
                )}
                {(chatData.singleChoice || chatData.multiChoice) && (
                  <View style={styles.quizDataItem}>
                    <ThemeText style={styles.quizDataLabel}>{t('questions')}:</ThemeText>
                    <ThemeTextSecondary style={styles.quizDataValue}>
                      {chatData.singleChoice || 0} {t('singleChoice')} + {chatData.multiChoice || 0} {t('multiChoice')}
                    </ThemeTextSecondary>
                  </View>
                )}
                {chatData.duration && (
                  <View style={styles.quizDataItem}>
                    <ThemeText style={styles.quizDataLabel}>{t('duration')}:</ThemeText>
                    <ThemeTextSecondary style={styles.quizDataValue}>
                      {Math.floor(chatData.duration / 60)}h {chatData.duration % 60}m
                    </ThemeTextSecondary>
                  </View>
                )}
              </View>
            </View>
          )}

          <View style={styles.chatMessagesContainer}>
            {chatMessages.map((message, index) => (
              <View key={message.id} style={[
                styles.chatMessage,
                message.type === 'user' ? [styles.userMessage,{backgroundColor: colors.inputBox}] : [styles.botMessage, {backgroundColor: colors.card}]
              ]}>
                {editingMessageId === message.id ? (
                  // Edit mode
                  <View style={[styles.editMessageContainer, {backgroundColor: colors.card}]}>
                    <TextInput
                      style={[styles.editMessageInput, {backgroundColor: colors.inputBox}, {color: colors.text}]}
                      value={editInput}
                      onChangeText={setEditInput}
                      multiline
                      autoFocus
                      placeholder={t('editYourMessage')}
                      placeholderTextColor= {colors.inputBox}
                    />
                    <View style={styles.editMessageButtons}>
                      <TouchableOpacity
                        style={styles.saveEditButton}
                        onPress={() => saveEditedMessage(message.id)}
                      >
                        <Text style={styles.saveEditButtonText}>✓</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.cancelEditButton}
                        onPress={cancelEditing}
                      >
                        <Text style={styles.cancelEditButtonText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  // Display mode
                  <>
                    <ThemeText style={[
                      styles.chatMessageText
                    ]}>
                      {message.text}
                    </ThemeText>
                    {message.type === 'user' && (
                      <TouchableOpacity
                        style={styles.editMessageButton}
                        onPress={() => startEditingMessage(message.id, message.text)}
                      >
                        <Text style={styles.editMessageButtonText}>✏️</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            ))}
            
            {/* Current Question Display */}
            {currentQuestion !== undefined && currentQuestion >= 0 && currentQuestion < getConditionalQuestions().length && (
              <View style={[styles.currentQuestionContainer, {backgroundColor: colors.card}]}>
                <ThemeText style={styles.currentQuestionText}>
                  {getConditionalQuestions()[currentQuestion].question}
                </ThemeText>
                {getConditionalQuestions()[currentQuestion].description && (
                  <ThemeTextSecondary style={styles.currentQuestionDescription}>
                    {getConditionalQuestions()[currentQuestion].description}
                  </ThemeTextSecondary>
                )}
                
                {/* Options for multiple choice questions */}
                {getConditionalQuestions()[currentQuestion]?.type === 'options' && (
                  <View style={styles.optionsContainer}>
                    {getConditionalQuestions()[currentQuestion]?.options && 
                     Array.isArray(getConditionalQuestions()[currentQuestion].options) &&
                     getConditionalQuestions()[currentQuestion].options.map((option, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.optionButton}
                        onPress={() => handleChatInput(option)}
                      >
                        <Text style={styles.optionButtonText}>{option}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                
                {/* Topic selection */}
                {getConditionalQuestions()[currentQuestion]?.type === 'topics' && (
                  <View style={styles.topicsContainer}>
                    <Text style={styles.topicsLabel}>Available topics:</Text>
                    <View style={styles.topicsGrid}>
                      {getConditionalQuestions()[currentQuestion]?.availableTopics && 
                       Array.isArray(getConditionalQuestions()[currentQuestion].availableTopics) &&
                       getConditionalQuestions()[currentQuestion].availableTopics.map((topic, index) => (
                        <TouchableOpacity
                          key={index}
                          style={[
                            styles.topicChip,
                            chatData.topics && Array.isArray(chatData.topics) && chatData.topics.includes(topic) && styles.topicChipSelected
                          ]}
                          onPress={() => {
                            const currentTopics = chatData.topics || [];
                            if (Array.isArray(currentTopics)) {
                              if (currentTopics.includes(topic)) {
                                setChatData(prev => ({
                                  ...prev,
                                  topics: currentTopics.filter(t => t !== topic)
                                }));
                              } else {
                                setChatData(prev => ({
                                  ...prev,
                                  topics: [...currentTopics, topic]
                                }));
                              }
                            }
                          }}
                        >
                          <Text style={[
                            styles.topicChipText,
                            chatData.topics && Array.isArray(chatData.topics) && chatData.topics.includes(topic) && styles.topicChipTextSelected
                          ]}>
                            {topic}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <Text style={styles.topicsHint}>
                      {t('youCanAlsoTypeCustomTopics')}
                    </Text>
                  </View>
                )}
                
                {/* Group selection */}
                {getConditionalQuestions()[currentQuestion]?.type === 'groupSelection' && (
                  <View style={styles.groupsContainer}>
                    <Text style={styles.groupsLabel}>Available groups:</Text>
                    {getConditionalQuestions()[currentQuestion]?.groups && 
                     Array.isArray(getConditionalQuestions()[currentQuestion].groups) &&
                     getConditionalQuestions()[currentQuestion].groups.length > 0 ? (
                      getConditionalQuestions()[currentQuestion].groups.map((group, index) => (
                        <TouchableOpacity
                          key={index}
                          style={[
                            styles.groupOption,
                            chatData.groupId === group.id && styles.groupOptionSelected
                          ]}
                          onPress={() => handleChatInput(group.id.toString())}
                        >
                          <Text style={[
                            styles.groupOptionText,
                            chatData.groupId === group.id && styles.groupOptionTextSelected
                          ]}>
                            👥 {group.name}
                          </Text>
                          {chatData.groupId === group.id && (
                            <Text style={styles.groupCheckmark}>✓</Text>
                          )}
                        </TouchableOpacity>
                      ))
                    ) : (
                      <Text style={styles.noGroupsText}>{t('noGroupsAvailable')}</Text>
                    )}
                  </View>
                )}
                
                {/* Number input with min/max */}
                {getConditionalQuestions()[currentQuestion]?.type === 'number' && (
                  <View style={styles.numberInputContainer}>
                    <Text style={styles.numberHint}>
                      Min: {getConditionalQuestions()[currentQuestion]?.min || 0} | 
                      Max: {getConditionalQuestions()[currentQuestion]?.max || 100}
                      {getConditionalQuestions()[currentQuestion]?.default && 
                        ` | Default: ${getConditionalQuestions()[currentQuestion].default}`
                      }
                    </Text>
                  </View>
                )}
                
                {/* DateTime input with date picker */}
                {getConditionalQuestions()[currentQuestion]?.type === 'datetime' && (
                  <View style={styles.datetimeContainer}>
                    <Text style={styles.datetimeHint}>
                      {t('selectDateAndTime')}
                    </Text>
                    <View style={styles.datetimeButtonsContainer}>
                      <TouchableOpacity
                        style={styles.datetimeButton}
                        onPress={() => {
                          if (Platform.OS === 'web') {
                            // For web, show date input
                            const dateInput = document.createElement('input');
                            dateInput.type = 'date';
                            dateInput.style.position = 'absolute';
                            dateInput.style.left = '-9999px';
                            dateInput.style.top = '-9999px';
                            document.body.appendChild(dateInput);
                            
                            dateInput.onchange = (e) => {
                              if (e.target.value) {
                                const selectedDate = new Date(e.target.value);
                                const currentTime = chatData[getConditionalQuestions()[currentQuestion].id] || new Date();
                                selectedDate.setHours(currentTime.getHours());
                                selectedDate.setMinutes(currentTime.getMinutes());
                                handleDateTimeSelection(
                                  getConditionalQuestions()[currentQuestion].id,
                                  selectedDate
                                );
                              }
                              document.body.removeChild(dateInput);
                            };
                            
                            dateInput.onblur = () => {
                              if (document.body.contains(dateInput)) {
                                document.body.removeChild(dateInput);
                              }
                            };
                            
                            dateInput.click();
                          } else {
                            // For mobile, show date picker
                            setActiveChatQuestionId(getConditionalQuestions()[currentQuestion].id);
                            setChatDatePickerActive(true);
                          }
                        }}
                      >
                        <Text style={styles.datetimeButtonText}>
                          📅 {t('selectDate')}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.datetimeButton}
                        onPress={() => {
                          if (Platform.OS === 'web') {
                            // For web, show time input
                            const timeInput = document.createElement('input');
                            timeInput.type = 'time';
                            timeInput.style.position = 'absolute';
                            timeInput.style.left = '-9999px';
                            timeInput.style.top = '-9999px';
                            document.body.appendChild(timeInput);
                            
                            timeInput.onchange = (e) => {
                              if (e.target.value) {
                                const currentDate = chatData[getConditionalQuestions()[currentQuestion].id] || new Date();
                                const [hours, minutes] = e.target.value.split(':');
                                currentDate.setHours(parseInt(hours));
                                currentDate.setMinutes(parseInt(minutes));
                                handleDateTimeSelection(
                                  getConditionalQuestions()[currentQuestion].id,
                                  currentDate
                                );
                              }
                              document.body.removeChild(timeInput);
                            };
                            
                            timeInput.onblur = () => {
                              if (document.body.contains(timeInput)) {
                                document.body.removeChild(timeInput);
                              }
                            };
                            
                            timeInput.click();
                          } else {
                            // For mobile, show time picker
                            setActiveChatQuestionId(getConditionalQuestions()[currentQuestion].id);
                            setChatTimePickerActive(true);
                          }
                        }}
                      >
                        <Text style={styles.datetimeButtonText}>
                          🕐 {t('selectTime')}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    {chatData[getConditionalQuestions()[currentQuestion]?.id] && (
                      <Text style={styles.selectedDateTime}>
                        {t('selected')}: {chatData[getConditionalQuestions()[currentQuestion].id].toLocaleString()}
                      </Text>
                    )}
                  </View>
                )}
                {/* Instructions input with existing instructions display */}
                {getConditionalQuestions()[currentQuestion]?.type === 'text' && 
                 getConditionalQuestions()[currentQuestion]?.id === 'instructions' && (
                  <View style={styles.instructionsContainer}>
                    {chatData.instructions && Array.isArray(chatData.instructions) && chatData.instructions.length > 0 && (
                      <View style={styles.existingInstructionsContainer}>
                        <Text style={styles.existingInstructionsLabel}>
                          {t('existingInstructions')}:
                        </Text>
                        {chatData.instructions.map((instruction, index) => (
                          <View key={index} style={styles.instructionItem}>
                            <Text style={styles.instructionText}>
                              {index + 1}. {instruction}
                            </Text>
                            <TouchableOpacity
                              style={styles.removeInstructionButton}
                              onPress={() => {
                                if (chatData.instructions && Array.isArray(chatData.instructions)) {
                                  const updatedInstructions = chatData.instructions.filter((_, i) => i !== index);
                                  setChatData(prev => ({ ...prev, instructions: updatedInstructions }));
                                }
                              }}
                            >
                              <Text style={styles.removeInstructionButtonText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}
                    <Text style={styles.instructionsHint}>
                      {t('instructionsHint')}
                    </Text>
                    <View style={styles.addInstructionRow}>
                      <TextInput
                        style={styles.instructionInput}
                        value={chatInput}
                        onChangeText={setChatInput}
                        placeholder={t('enterInstructionOrMultiple')}
                        placeholderTextColor="#a0aec0"
                        multiline
                      />
                      <TouchableOpacity
                        style={styles.addInstructionButton}
                        onPress={() => {
                          if (chatInput.trim()) {
                            handleChatInput(chatInput);
                          }
                        }}
                        disabled={!chatInput.trim() || currentQuestion === undefined}
                      >
                        <Text style={styles.addInstructionButtonText}>+</Text>
                      </TouchableOpacity>
                    </View>
                    
                    {/* Next Question Button for Instructions */}
                    <View style={styles.instructionButtonsRow}>
                      <TouchableOpacity
                        style={styles.skipInstructionsButton}
                        onPress={() => {
                          setChatData(prev => ({ ...prev, instructions: [] }));
                          // Move to next question
                          if (currentQuestion < getConditionalQuestions().length - 1) {
                            const nextQuestionIndex = currentQuestion + 1;
                            const nextQuestion = getConditionalQuestions()[nextQuestionIndex];
                            if (nextQuestion) {
                              setCurrentQuestion(nextQuestionIndex);
                              const botMessage = { 
                                id: generateMessageId(),
                                type: 'bot', 
                                text: nextQuestion.question,
                                timestamp: new Date()
                              };
                              setChatMessages(prev => [...prev, botMessage]);
                            }
                          }
                        }}
                      >
                        <Text style={styles.skipInstructionsButtonText}>{t('skipInstructions')}</Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity
                        style={styles.nextQuestionButton}
                        onPress={() => {
                          // Move to next question
                          if (currentQuestion < getConditionalQuestions().length - 1) {
                            const nextQuestionIndex = currentQuestion + 1;
                            const nextQuestion = getConditionalQuestions()[nextQuestionIndex];
                            if (nextQuestion) {
                              setCurrentQuestion(nextQuestionIndex);
                              const botMessage = { 
                                id: generateMessageId(),
                                type: 'bot', 
                                text: nextQuestion.question,
                                timestamp: new Date()
                              };
                              setChatMessages(prev => [...prev, botMessage]);
                            }
                          }
                        }}
                      >
                        <Text style={styles.nextQuestionButtonText}>{t('nextQuestion')}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>
          
          <View style={styles.chatInputContainer}>
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.keyboardAvoidingContainer}
            >
              <TextInput
                style={[
                  styles.chatInput,
                  { 
                    minHeight: 56,
                    maxHeight: 120,
                    height: Math.max(56, Math.min(120, chatInput.split('\n').length * 20 + 36))
                  }
                ]}
                value={chatInput}
                onChangeText={setChatInput}
                placeholder={
                  currentQuestion === undefined ? t('typeYourAnswer') :
                  getConditionalQuestions()[currentQuestion]?.type === 'options' 
                    ? t('orTypeYourOwnAnswer') 
                    : getConditionalQuestions()[currentQuestion]?.type === 'topics'
                    ? t('typeTopicsSeparatedByCommas')
                    : getConditionalQuestions()[currentQuestion]?.type === 'number'
                    ? t('enterANumber')
                    : getConditionalQuestions()[currentQuestion]?.type === 'datetime'
                    ? t('enterDateAndTime')
                    : getConditionalQuestions()[currentQuestion]?.type === 'text' && getConditionalQuestions()[currentQuestion]?.id === 'instructions'
                    ? t('enterInstructionOrMultiple')
                    : t('typeYourAnswer')
                }
                placeholderTextColor="#a0aec0"
                multiline
                textAlignVertical="top"
                onSubmitEditing={() => {
                  if (currentQuestion !== undefined && 
                      getConditionalQuestions()[currentQuestion]?.id === 'instructions' && 
                      chatInput.trim()) {
                    handleChatInput(chatInput);
                  }
                }}
                blurOnSubmit={false}
                onContentSizeChange={() => {
                  // Auto-scroll to bottom when input size changes
                  setTimeout(() => {
                    if (chatScrollRef.current) {
                      chatScrollRef.current.scrollToEnd({ animated: true });
                    }
                  }, 100);
                }}
              />
            </KeyboardAvoidingView>
            <TouchableOpacity 
              style={styles.chatSendButton}
              onPress={() => handleChatInput(chatInput)}
              disabled={!chatInput.trim() || currentQuestion === undefined}
            >
              <Ionicons name="send" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {currentQuestion !== undefined && currentQuestion >= 0 && currentQuestion >= getConditionalQuestions().length - 1 && Object.keys(chatData).length > 0 && (
            <TouchableOpacity 
              style={styles.createFromChatButton}
              onPress={createQuizFromChat}
            >
              <Text style={styles.createFromChatButtonText}>{t('createQuizFromChat')}</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      ) : (
        /* Original Form */
        <>

      <View style={[styles.card, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>📋 {t('quizConfiguration')}</ThemeText>
        
        <ThemeText style={styles.label}>{t('quizType')}</ThemeText>
        <View style={styles.toggleContainer}>
          {[
            { key: 'Individual', label: t('individual') },
            { key: 'Private Group', label: t('privateGroup') },
            { key: 'Public', label: t('public') }
          ].map(type => (
            <TouchableOpacity
              key={type.key}
              style={[styles.toggleButton, {backgroundColor: colors.box}, quizType === type.key && styles.activeToggle]}
              onPress={() => setQuizType(type.key)}
            >
              <ThemeTextSecondary style={[styles.toggleText, quizType === type.key && styles.activeToggleText]}>
                {type.label}
              </ThemeTextSecondary>
            </TouchableOpacity>
          ))}
        </View>
        <ThemeText style={styles.label}>{t('language')}</ThemeText>
        <View style={styles.toggleContainer}>
          {[
            { key: 'hi', label: t('hindi') },
            { key: 'en', label: t('english') }
          ].map(type => (
            <TouchableOpacity
              key={type.key}
              style={[styles.toggleButton, {backgroundColor: colors.box}, language === type.key && styles.activeToggle]}
              onPress={() => setLanguage(type.key)}
            >
              <ThemeTextSecondary style={[styles.toggleText, language === type.key && styles.activeToggleText]}>
                {type.label}
              </ThemeTextSecondary>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>{t('quizTitle')}</Text>
        <TextInput 
          value={title} 
          onChangeText={setTitle} 
          style={styles.input}
          placeholder={t('enterQuizTitle')}
          placeholderTextColor="#a0aec0"
        />

        <Text style={styles.label}>{t('description')}</Text>
        <TextInput 
          value={description} 
          onChangeText={setDescription} 
          style={[styles.input, styles.textArea]}
          placeholder={t('enterDescription')}
          placeholderTextColor="#a0aec0"
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>{t('instructions')}</Text>
        {instructions.map((instruction, index) => (
          <View key={index} style={styles.instructionRow}>
            <TextInput
              style={styles.instructionInput}
              value={instruction}
              onChangeText={(value) => updateInstruction(index, value)}
              placeholder={t('enterInstruction')}
              placeholderTextColor="#a0aec0"
            />
            {instructions.length > 1 && (
              <TouchableOpacity onPress={() => removeInstruction(index)} style={styles.removeButton}>
                <Text style={styles.removeButtonText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
        <TouchableOpacity style={styles.addButton} onPress={addInstruction}>
          <Text style={styles.addButtonText}>+ {t('addInstruction')}</Text>
        </TouchableOpacity>
      </View>

      {/* Schedule */}
      <View style={[styles.card, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>⏰ {t('schedule')}</ThemeText>
        
        <Text style={styles.label}>{t('startDate')}</Text>
        {Platform.OS === 'web' ? (
          <View style={styles.dateTimeContainer}>
            <input
              style={styles.dateTimeInput}
              type="date"
              value={startDate.toISOString().split('T')[0]}
              onChange={(e) => handleWebDateTimeChange('start', 'date', e.target.value)}
            />
            <input
              style={styles.dateTimeInput}
              type="time"
              value={startDate.toTimeString().slice(0, 5)}
              onChange={(e) => handleWebDateTimeChange('start', 'time', e.target.value)}
            />
          </View>
        ) : (
          <View style={styles.dateTimeContainer}>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowStartDatePicker(true)}
            >
              <Text style={styles.dateTimeText}>📅 {formatDate(startDate)}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowStartTimePicker(true)}
            >
              <Text style={styles.dateTimeText}>🕐 {formatTime(startDate)}</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.label}>{t('endDate')}</Text>
        {Platform.OS === 'web' ? (
          <View style={styles.dateTimeContainer}>
            <input
              style={styles.dateTimeInput}
              type="date"
              value={endDate.toISOString().split('T')[0]}
              onChange={(e) => handleWebDateTimeChange('end', 'date', e.target.value)}
            />
            <input
              style={styles.dateTimeInput}
              type="time"
              value={endDate.toTimeString().slice(0, 5)}
              onChange={(e) => handleWebDateTimeChange('end', 'time', e.target.value)}
            />
          </View>
        ) : (
          <View style={styles.dateTimeContainer}>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Text style={styles.dateTimeText}>📅 {formatDate(endDate)}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowEndTimePicker(true)}
            >
              <Text style={styles.dateTimeText}>🕐 {formatTime(endDate)}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Duration Field */}
        <Text style={styles.label}>{t('quizDuration')}</Text>
        <TextInput
          value={duration ? duration.toString() : '60'}
          onChangeText={(text) => {
            const newDuration = parseInt(text) || 0;
            // Validate that duration doesn't exceed the time window
            const maxDuration = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60));
            if (newDuration > maxDuration) {
              Alert.alert(t('error'), t('durationExceedsTimeWindow'));
              return;
            }
            setDuration(newDuration);
          }}
          style={styles.input}
          keyboardType="numeric"
          placeholder="60"
          placeholderTextColor="#a0aec0"
        />
        
        <View style={styles.durationContainer}>
          <Text style={styles.durationText}>
            ⏱️ {t('calculatedDuration')}: {Math.floor((duration || 60) / 60)}h {(duration || 60) % 60}m
          </Text>
          <Text style={styles.durationValidation}>
            {t('maxAllowedDuration')}: {Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60))}h {Math.floor(((endDate.getTime() - startDate.getTime()) / (1000 * 60)) % 60)}m
          </Text>
        </View>
        
        <Text style={styles.durationHint}>
          {t('durationHint')}
        </Text>
      </View>

      {/* Question Source */}
      <View style={[styles.card, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>📝 Question Source</ThemeText>
        
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t('insertOwnQuestions')}</Text>
          <Switch
            value={insertOwnQuestions}
            onValueChange={setInsertOwnQuestions}
            trackColor={{ false: '#cbd5e0', true: '#667eea' }}
            thumbColor={insertOwnQuestions ? '#ffffff' : '#f7fafc'}
          />
        </View>

        {insertOwnQuestions ? (
          <View style={styles.fileUploadContainer}>
            <Text style={styles.label}>{t('uploadQuestionFile')}</Text>
            <TouchableOpacity 
              style={styles.uploadButton}
              onPress={uploadQuestionFile}
            >
              <Text style={styles.uploadButtonText}>
                📁 {questionFile ? questionFile.name : t('chooseQuestionFile')}
              </Text>
            </TouchableOpacity>
            <Text style={styles.uploadHint}>
              {t('supportedFormats')}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.label}>{t('selectTopics')}</Text>
            <View style={styles.topicsGrid}>
              {predefinedTopics.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  onPress={() => toggleTopic(tag)}
                  style={[styles.topicChip, selectedTags.includes(tag) && styles.topicSelected]}
                >
                  <Text style={[styles.topicText, selectedTags.includes(tag) && styles.topicSelectedText]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.customTopicRow}>
              <TextInput
                value={customTopic}
                onChangeText={setCustomTopic}
                placeholder={t('enterCustomTopic')}
                style={[styles.input, styles.customTopicInput]}
                placeholderTextColor="#a0aec0"
              />
              <TouchableOpacity 
                style={styles.addButton}
                onPress={handleCustomTopicAdd}
              >
                <Text style={styles.addButtonText}>{t('addCustomTopic')}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* Question Distribution */}
      {!insertOwnQuestions && (
        <View style={[styles.card, {backgroundColor: colors.card}]}>
          <ThemeText style={styles.cardTitle}>🔢 Question Distribution</ThemeText>
          
          <View style={styles.questionTypeRow}>
            <View style={styles.questionTypeItem}>
              <Text style={styles.label}>{t('singleChoiceQuestions')}</Text>
              <TextInput
                value={singleChoiceCount.toString()}
                onChangeText={(text) => setSingleChoiceCount(parseInt(text) || 0)}
                style={styles.input}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#a0aec0"
              />
            </View>
            <View style={styles.questionTypeItem}>
              <Text style={styles.label}>{t('multiChoiceQuestions')}</Text>
              <TextInput
                value={multiChoiceCount.toString()}
                onChangeText={(text) => setMultiChoiceCount(parseInt(text) || 0)}
                style={styles.input}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#a0aec0"
              />
            </View>
          </View>

          <Text style={styles.label}>{t('totalQuestions')}</Text>
          <TextInput
            value={totalQuestions.toString()}
            style={[styles.input, styles.disabledInput]}
            editable={false}
            placeholder={t('autoCalculated')}
            placeholderTextColor="#a0aec0"
          />
        </View>
      )}

      <View style={[styles.card, {backgroundColor: colors.card}]}>
          <ThemeText style={styles.cardTitle}>📋 {t('markingScheme')}</ThemeText>
          <Text style={styles.label}>{t('correctMarks')}</Text>
          <TextInput 
            value={correctMarks} 
            onChangeText={setCorrectMarks} 
            style={styles.input}
            keyboardType="numeric"
            placeholder="1"
            placeholderTextColor="#a0aec0"
          />
          <Text style={styles.label}>{t('wrongMarks')}</Text>
          <TextInput 
            value={wrongMarks} 
            onChangeText={setWrongMarks} 
            style={styles.input}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#a0aec0"
          />
        </View>

      {/* Access Settings */}
      {quizType === 'Public' && (
        <View style={[styles.card, {backgroundColor: colors.card}]}>
          <ThemeText style={styles.cardTitle}>🔐 {t('accessSettings')}</ThemeText>
          <Text style={styles.label}>{t('inviteCode')}</Text>
          <TextInput 
            value={inviteCode} 
            onChangeText={setInviteCode} 
            style={styles.input}
            placeholder={t('enterInviteCode')}
            placeholderTextColor="#a0aec0"
          />
        </View>
      )}

      {quizType === 'Private Group' && (
        <View style={[styles.card, {backgroundColor: colors.card}]}>
          <ThemeText style={styles.cardTitle}>🔐 {t('accessSettings')}</ThemeText>
          <Text style={styles.label}>{t('selectGroup')}</Text>
          
          {groups && groups.length > 0 ? (
            <View style={styles.dropdownContainer}>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowGroupDropdown(!showGroupDropdown)}
              >
                <Text style={styles.dropdownText}>
                  {getSelectedGroupName() || t('chooseGroup')}
                </Text>
                <Text style={styles.dropdownArrow}>
                  {showGroupDropdown ? '▲' : '▼'}
                </Text>
              </TouchableOpacity>

              {showGroupDropdown && (
                <View style={styles.dropdownList}>
                  {groups.map(group => (
                    <TouchableOpacity
                      key={group.id}
                      style={[
                        styles.dropdownItem,
                        groupId === group.id && styles.selectedDropdownItem
                      ]}
                      onPress={() => selectGroup(group.id)}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        groupId === group.id && styles.selectedDropdownItemText
                      ]}>
                        👥 {group.name}
                      </Text>
                      <Text style={styles.checkmark}>
                        {groupId === group.id ? '✓' : ''}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ) : (
            <Text style={styles.noGroupsText}>{t('noGroupsAvailable')}</Text>
          )}
        </View>
      )}

      {/* Submit Button */}
      <TouchableOpacity 
        style={styles.submitButton}
        onPress={handleSubmit}
      >
        <Text style={styles.submitButtonText}>
          🚀 {isEditing ? t('updateQuizButton') : t('createQuizButton')}
        </Text>
      </TouchableOpacity>

      {/* Date/Time Pickers - Only for mobile */}
      {Platform.OS !== 'web' && showStartDatePicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={onStartDateChange}
        />
      )}
      {Platform.OS !== 'web' && showStartTimePicker && (
        <DateTimePicker
          value={startDate}
          mode="time"
          display="default"
          onChange={onStartTimeChange}
        />
      )}
      {Platform.OS !== 'web' && showEndDatePicker && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display="default"
          onChange={onEndDateChange}
        />
      )}
      {Platform.OS !== 'web' && showEndTimePicker && (
        <DateTimePicker
          value={endDate}
          mode="time"
          display="default"
          onChange={onEndTimeChange}
        />
      )}
      
      {/* Chat Date/Time Pickers - Only for mobile */}
      {Platform.OS !== 'web' && chatDatePickerActive && (
        <DateTimePicker
          value={chatData[activeChatQuestionId] || new Date()}
          mode="date"
          display="default"
          onChange={onChatDateChange}
        />
      )}
      {Platform.OS !== 'web' && chatTimePickerActive && (
        <DateTimePicker
          value={chatData[activeChatQuestionId] || new Date()}
          mode="time"
          display="default"
          onChange={onChatTimeChange}
        />
      )}
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...(Platform.OS === 'web' && {
      height: '100vh',
    }),
  },
  scrollContent: {
    padding: Platform.OS === 'web' ? 24 : 16,
    paddingBottom: Platform.OS === 'web' ? 80 : 60,
    ...(Platform.OS === 'web' && {
      maxWidth: 800,
      alignSelf: 'center',
      width: '100%',
    }),
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 20,
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
    borderRadius: 16,
    marginHorizontal: -4,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: Platform.OS === 'web' ? 20 : 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: Platform.OS === 'web' ? 12 : 11,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '400',
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12
  },
  input: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    backgroundColor: '#ffffff',
    fontSize: 12,
    minHeight: Platform.OS === 'android' ? 44 : 42,
    color: '#1f2937',
    textAlignVertical: 'top',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  toggleContainer: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
    marginBottom: 20,
  },
  toggleButton: {
    flex: Platform.OS === 'web' ? 1 : undefined,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    minHeight: 48,
    justifyContent: 'center',
  },
  activeToggle: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  toggleText: {
    fontSize: 11,
    fontWeight: '500'
  },
  activeToggleText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  dateTimeButton: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  dateTimeText: {
    fontSize: 11,
    color: '#374151',
    fontWeight: '500',
  },
  dateTimeInput: {
    flex: 1,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#ffffff',
    fontSize: 14,
    color: '#1f2937',
    minHeight: 48,
  },
  durationContainer: {
    marginTop: 8,
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  durationText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  topicChip: {
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  topicSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  topicText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#64748b',
  },
  topicSelectedText: {
    color: '#ffffff',
  },
  customTopicRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  customTopicInput: {
    flex: 1,
    marginBottom: 0,
  },
  addButton: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    alignSelf: 'flex-end',
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  removeButton: {
    backgroundColor: '#ef4444',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
  },
  removeButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 12,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 12,
  },
  questionTypeRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
  },
  questionTypeItem: {
    flex: Platform.OS === 'web' ? 1 : undefined,
  },
  submitButton: {
    backgroundColor: '#667eea',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 54,
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 13,
  },
  fileUploadContainer: {
    marginBottom: 20,
  },
  uploadButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  uploadButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 12,
  },
  uploadHint: {
    fontSize: 9,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  noGroupsText: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'center',
    padding: 20,
    fontStyle: 'italic',
  },
  disabledInput: {
    backgroundColor: '#f7fafc',
    color: '#718096',
  },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  dropdownText: {
    flex: 1,
    fontSize: 12,
    color: '#374151',
  },
  dropdownArrow: {
    fontSize: 16,
    color: '#374151',
  },
  dropdownList: {
    position: 'absolute',
    width: '100%',
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 12,
    zIndex: 1000,
  },
  dropdownItem: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownItemText: {
    fontSize: 12,
    color: '#374151',
  },
  selectedDropdownItem: {
    backgroundColor: '#f1f5f9',
  },
  selectedDropdownItemText: {
    color: '#3b82f6',
  },
  checkmark: {
    fontSize: 16,
    color: '#3b82f6',
  },
  chatToggleContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginHorizontal: 20,
    marginTop: 20,
  },
  chatToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  chatToggleButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  chatToggleText: {
    fontSize: 14,
    fontWeight: '500'
  },
  chatToggleTextActive: {
    fontWeight: '600',
  },
  chatContainer: {
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
    minHeight: 500, // Increased from 400
  },
  chatContainerContent: {
    paddingBottom: 20,
  },
  chatHistoryHeader: {
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  chatHistoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  chatHistorySubtitle: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  chatMessagesContainer: {
    marginBottom: 16,
    minHeight: 200,
  },
  chatMessagesContent: {
    paddingBottom: 20,
  },
  chatMessage: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    maxWidth: '80%',
    position: 'relative',
  },
  userMessage: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
    paddingRight: 40, // Space for edit button
  },
  botMessage: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  chatMessageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  chatInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  chatInput: {
    flex: 1,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    textAlignVertical: 'top',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    lineHeight: 22,
    minHeight: 56,
    maxHeight: 120,
  },
  chatSendButton: {
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
    minHeight: 48,
  },
  createFromChatButton: {
    backgroundColor: '#3b82f6',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  createFromChatButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  currentQuestionContainer: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  currentQuestionText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 24,
  },
  currentQuestionDescription: {
    fontSize: 16,
    marginBottom: 16,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  optionsContainer: {
    gap: 8,
    marginBottom: 16,
  },
  optionButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  optionButtonText: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
  },
  topicsContainer: {
    marginBottom: 16,
  },
  topicsLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    lineHeight: 22,
  },
  topicChip: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  topicChipSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  topicChipText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  topicChipTextSelected: {
    color: '#ffffff',
  },
  topicsHint: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  groupsContainer: {
    marginBottom: 16,
  },
  groupsLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    lineHeight: 22,
  },
  groupOption: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  groupOptionSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  groupOptionText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 22,
  },
  groupOptionTextSelected: {
    color: '#ffffff',
  },
  groupCheckmark: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  numberInputContainer: {
    marginBottom: 16,
  },
  numberHint: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    textAlign: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 6,
    lineHeight: 20,
  },
  datetimeContainer: {
    marginBottom: 16,
  },
  datetimeHint: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    textAlign: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    lineHeight: 20,
  },
  datetimeDefault: {
    fontSize: 14,
    color: '#059669',
    textAlign: 'center',
    backgroundColor: '#ecfdf5',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    lineHeight: 20,
  },
  instructionsContainer: {
    marginBottom: 16,
  },
  existingInstructionsContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  existingInstructionsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    lineHeight: 20,
  },
  instructionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  removeInstructionButton: {
    backgroundColor: '#ef4444',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
  },
  removeInstructionButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 12,
  },
  instructionsHint: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  addInstructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  instructionInput: {
    flex: 1,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#ffffff',
    fontSize: 14,
    minHeight: 48,
    color: '#1f2937',
    textAlignVertical: 'top',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    lineHeight: 20,
  },
  addInstructionButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
    minHeight: 48,
  },
  addInstructionButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
  instructionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  skipInstructionsButton: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  skipInstructionsButtonText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  editMessageContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 12,
    width: '100%',
  },
  editMessageInput: {
    width: '100%',
    fontSize: 16,
    textAlignVertical: 'top',
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    minHeight: 48,
    maxHeight: 120,
  },
  editMessageButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  saveEditButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveEditButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelEditButton: {
    backgroundColor: '#ef4444',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelEditButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  editMessageButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 8,
    zIndex: 1,
  },
  editMessageButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  keyboardAvoidingContainer: {
    flex: 1,
  },
  quizDataSummary: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  quizDataTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    lineHeight: 20,
  },
  quizDataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quizDataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  quizDataLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginRight: 8,
    lineHeight: 20,
  },
  quizDataValue: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 20,
  },
  datetimeButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  datetimeButton: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  datetimeButtonText: {
    fontSize: 11,
    color: '#374151',
    fontWeight: '500',
  },
  selectedDateTime: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    fontStyle: 'italic',
  },
  durationHint: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    textAlign: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    lineHeight: 20,
  },
  nextQuestionButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  nextQuestionButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  durationValidation: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    textAlign: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    lineHeight: 20,
  },
});

export default CreateQuizForm;
