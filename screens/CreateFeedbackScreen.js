import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '@react-navigation/native';
import config from '../utils/config';
import { useTheme } from '../context/ThemeContext';
import ThemeText from '../components/ThemeText';
import ThemeTextSecondary from '../components/ThemeTextSecondary';

const CreateFeedbackScreen = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigation = useNavigation();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState('');
  const {colors} = useTheme();

  const handleSubmit = async () => {
    if (!rating || rating < 1 || rating > 5) {
      Alert.alert(t('error'), t('pleaseSelectValidRating'));
      return;
    }

    const feedbackData = {
      userId: user.id,
      rating,
      comment,
      tags,
    };

    try {
      const res = await fetch(`${config.BASE_URL}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(feedbackData)
      });

      if (res.ok) {
        Alert.alert(t('success'), t('feedbackSubmittedSuccessfully'));
        setRating(0);
        setComment('');
        setTags([]);
        setNewTag('');
        navigation.navigate('Home');
      } else {
        const err = await res.text();
        Alert.alert(t('error'), `${t('error')}: ${err}`);
      }
    } catch (err) {
      Alert.alert(t('error'), `${t('failedToSubmitFeedback')}: ${err.message}`);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
            style={styles.starButton}
          >
            <Ionicons
              name={star <= rating ? 'star' : 'star-outline'}
              size={36}
              color={star <= rating ? '#fbbf24' : '#d1d5db'}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const getRatingText = () => {
    switch(rating) {
      case 1: return '😞 Poor';
      case 2: return '😐 Fair';
      case 3: return '🙂 Good';
      case 4: return '😊 Very Good';
      case 5: return '🤩 Excellent';
      default: return '';
    }
  };

  return (
    <ScrollView style={[styles.container]} showsVerticalScrollIndicator={false}>
      {/* Header with Gradient */}

      {/* Main Content */}
      <View style={styles.content}>
        {/* Rating Section */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="star" size={24} color="#fbbf24" />
            <ThemeText style={styles.sectionTitle}>{t('rating')}</ThemeText>
          </View>
          <ThemeText style={styles.sectionSubtitle}>{t('howWouldYouRate')}</ThemeText>
          
          {renderStars()}
          
          {rating > 0 && (
            <View style={styles.ratingFeedback}>
              <Text style={styles.ratingText}>{getRatingText()}</Text>
              <ThemeText style={styles.ratingSubtext}>
                {rating} {t('outOf')} 5 {t('stars')}
              </ThemeText>
            </View>
          )}
        </View>

        {/* Comments Section */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="chatbubble-outline" size={24} color="#6366f1" />
            <ThemeText style={styles.sectionTitle}>{t('comments')}</ThemeText>
            <ThemeTextSecondary style={styles.optionalText}>({t('optional')})</ThemeTextSecondary>
          </View>
          <TextInput
            style={[styles.textArea,  {backgroundColor: colors.inputBox}]}
            value={comment}
            onChangeText={setComment}
            placeholder={t('shareYourThoughts')}
            placeholderTextColor={colors.secondaryText}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Tags Section */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="pricetag-outline" size={24} color="#10b981" />
            <ThemeText style={styles.sectionTitle}>{t('tags')}</ThemeText>
            <ThemeTextSecondary style={styles.optionalText}>({t('optional')})</ThemeTextSecondary>
          </View>
          
          <View style={styles.tagInputContainer}>
            <TextInput
              style={[styles.tagInput, {backgroundColor: colors.inputBox}]}
              value={newTag}
              onChangeText={setNewTag}
              placeholder={t('addTag')}
              placeholderTextColor={colors.secondaryText}
              onSubmitEditing={addTag}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addTagButton} onPress={addTag}>
              <Ionicons name="add" size={20} color="white" />
            </TouchableOpacity>
          </View>
          
          {tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                  <TouchableOpacity onPress={() => removeTag(tag)} style={styles.removeTagButton}>
                    <Ionicons name="close" size={16} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Ionicons name="send" size={20} color="white" />
          <Text style={styles.submitButtonText}>{t('submitFeedback')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = {
  container: {
    flex: 1,
    //backgroundColor: '#f8fafc',
  },
  headerGradient: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  optionalText: {
    fontSize: 14,
    marginLeft: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  ratingFeedback: {
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  ratingSubtext: {
    fontSize: 14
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
  tagInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  tagInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16
  },
  addTagButton: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  tagText: {
    fontSize: 14,
    color: '#1e40af',
    fontWeight: '500',
  },
  removeTagButton: {
    padding: 2,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
};

export default CreateFeedbackScreen;
