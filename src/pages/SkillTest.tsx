import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Paper,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  LinearProgress,
  Alert,
  Stack,
} from '@mui/material';
import { skillTestQuestions, Question } from '../data/skillTestQuestions';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { SkillLevel } from '../types';

const SkillTest = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [finalSkillLevel, setFinalSkillLevel] = useState<SkillLevel | null>(null);

  useEffect(() => {
    // Check if user is a teacher
    const checkUserRole = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error || data?.role !== 'teacher') {
        navigate('/');
      }
    };

    checkUserRole();
  }, [user, navigate]);

  const handleAnswer = (answer: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < skillTestQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateSkillLevel = (score: number): SkillLevel => {
    if (score >= 80) return 'Advanced';
    if (score >= 50) return 'Intermediate';
    return 'Basic';
  };

  const handleSubmit = async () => {
    if (!user) {
      setError('User not authenticated. Please log in again.');
      return;
    }

    if (answers.length !== skillTestQuestions.length) {
      setError('Please answer all questions before submitting.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Calculate score
      const correctAnswers = answers.reduce((count, answer, index) => {
        return count + (answer === skillTestQuestions[index].correctAnswer ? 1 : 0);
      }, 0);

      const score = (correctAnswers / skillTestQuestions.length) * 100;
      const skillLevel = calculateSkillLevel(score);

      console.log('Submitting test results:', {
        score,
        skillLevel,
        userId: user.id,
        answersCount: answers.length
      });

      // First, update the skill tests table
      const { error: testError } = await supabase
        .from('skill_tests')
        .insert([
          {
            user_id: user.id,
            score: Math.round(score),
            result: skillLevel
          }
        ]);

      if (testError) {
        console.error('Error inserting skill test:', testError);
        throw new Error('Failed to save test results');
      }

      // Then, update the user's skill level
      const { error: updateError } = await supabase
        .from('users')
        .update({ skill_level: skillLevel })
        .eq('id', user.id);

      if (updateError) {
        console.error('Error updating user skill level:', updateError);
        throw new Error('Failed to update skill level');
      }

      setFinalScore(score);
      setFinalSkillLevel(skillLevel);
      setShowResults(true);

    } catch (err) {
      console.error('Test submission error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while submitting the test. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  if (showResults) {
    return (
      <Container maxWidth="md">
        <Box sx={{ mt: 4, mb: 4 }}>
          <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h4" gutterBottom>
              Test Results
            </Typography>
            <Typography variant="h2" color="primary" gutterBottom>
              {Math.round(finalScore)}%
            </Typography>
            <Typography variant="h5" gutterBottom>
              Your Skill Level: {finalSkillLevel}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Based on your performance, you have been assessed as a {finalSkillLevel?.toLowerCase()} level teacher.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={() => navigate('/teacher')}
              sx={{ mt: 2 }}
            >
              Go to Dashboard
            </Button>
          </Paper>
        </Box>
      </Container>
    );
  }

  const currentQ: Question = skillTestQuestions[currentQuestion];
  const progress = (answers.filter(Boolean).length / skillTestQuestions.length) * 100;

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Teacher Skill Assessment
        </Typography>
        <Typography color="text.secondary" paragraph>
          Complete this assessment to determine your teaching skill level. Answer all questions
          to the best of your ability.
        </Typography>

        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{ mb: 4, height: 8, borderRadius: 4 }}
        />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h6" gutterBottom>
            Question {currentQuestion + 1} of {skillTestQuestions.length}
          </Typography>
          <Typography paragraph>{currentQ.question}</Typography>

          <RadioGroup
            value={answers[currentQuestion] ?? ''}
            onChange={(e) => handleAnswer(Number(e.target.value))}
          >
            {currentQ.options.map((option, index) => (
              <FormControlLabel
                key={index}
                value={index}
                control={<Radio />}
                label={option}
              />
            ))}
          </RadioGroup>

          <Stack direction="row" spacing={2} justifyContent="space-between" sx={{ mt: 4 }}>
            <Button
              variant="outlined"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
            >
              Previous
            </Button>
            {currentQuestion < skillTestQuestions.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={answers[currentQuestion] === undefined}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="contained"
                color="primary"
                onClick={handleSubmit}
                disabled={answers.length !== skillTestQuestions.length || isSubmitting}
              >
                Submit Test
              </Button>
            )}
          </Stack>
        </Paper>
      </Box>
    </Container>
  );
};

export default SkillTest; 
