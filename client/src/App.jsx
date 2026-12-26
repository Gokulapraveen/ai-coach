import { useRef, useState } from 'react';
import './App.css';

const groups = {
  Attitude: [
    'How do you handle failure?',
    'How do you react when someone criticises your work?',
    'What motivates you to work every day?',
    'How do you handle pressure and deadlines?',
    'Tell me about a time you worked with a difficult teammate.',
    'Are you ready to learn new technologies quickly?',
    'What does success mean to you?',
    'Would you work late if the team needs it?'
  ],
  GD: [
    'Is Artificial Intelligence a threat to jobs?',
    'Work from home or work from office: which is better?',
    'Social media: a boon or a bane for students?',
    'Should coding be taught in every school?',
    'Is a degree more important than skills?',
    'Are startups better than big companies for freshers?',
    'Is online learning as good as classroom learning?',
    'Can technology solve all our problems?'
  ],
  'HR Meeting': [
    'Tell me about yourself.',
    'Why should we hire you?',
    'What are your strengths?',
    'What is your weakness?',
    'Where do you see yourself in five years?',
    'Why do you want to work in our company?',
    'Explain one of your projects.',
    'Why did you choose this career?',
    'Are you willing to relocate?',
    'Do you have any questions for us?'
  ]
};

const FILLERS = ['um', 'uh', 'like', 'actually', 'basically', 'you know'];

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

function analyse(answer) {
  const text = answer.trim();
  const words = text.split(/\s+/).length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length;
  const lower = ' ' + text.toLowerCase().replace(/[^a-z\s]/g, ' ') + ' ';
  const fillers = FILLERS.reduce(
    (count, f) => count + (lower.split(' ' + f + ' ').length - 1),
    0
  );
  const hasExample = /(for example|for instance|i built|i made|in my project|once)/i.test(text);

  let score = 4;
  if (words >= 40) score += 2;
  if (words >= 70) score += 1;
  if (sentences >= 3) score += 1;
  if (hasExample) score += 1;
  score -= Math.floor(fillers / 2);
  score = Math.max(1, Math.min(10, score));

  const tips = [];
  if (words < 40) tips.push('Your answer is short. Try to speak for at least 30 seconds.');
  if (words > 150) tips.push('Your answer is long. Keep it under one minute.');
  if (sentences < 3) tips.push('Use more short sentences. Pause after each one.');
  if (!hasExample) tips.push('Add one real example, like a project you built.');
  if (fillers > 2) tips.push('Too many filler words (um, like, actually). Pause instead.');
  if (tips.length === 0) tips.push('Good answer! Now practise saying it slowly and clearly.');

  return { score, words, sentences, fillers, tips };
}

function App() {
  const [group, setGroup] = useState('Attitude');
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const questions = groups[group];

  const stopMic = () => {
    if (listening && recognitionRef.current) recognitionRef.current.stop();
  };

  const toggleMic = () => {
    if (!SpeechRecognition) {
      alert('Please use Google Chrome for the mic.');
      return;
    }

    if (listening) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let spoken = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        spoken += event.results[i][0].transcript + ' ';
      }
      setAnswer((prev) => (prev + ' ' + spoken).trim());
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const getFeedback = () => {
    if (!answer.trim()) return;
    stopMic();
    setFeedback(analyse(answer));
  };

  const reset = () => {
    setAnswer('');
    setFeedback(null);
  };

  const next = () => {
    stopMic();
    setIndex((index + 1) % questions.length);
    reset();
  };

  const changeGroup = (name) => {
    stopMic();
    setGroup(name);
    setIndex(0);
    reset();
  };

  return (
    <div className="app">
      <header className="header">
        <h1>AI Interview Coach</h1>
        <span>
          Question {index + 1} of {questions.length}
        </span>
      </header>

      <div className="tabs">
        {Object.keys(groups).map((name) => (
          <button
            key={name}
            className={name === group ? 'tab active' : 'tab'}
            onClick={() => changeGroup(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="card question">
        <h2>{questions[index]}</h2>
      </div>

      <div className="card">
        <textarea
          placeholder="Type your answer, or click Speak and talk..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        <div className="buttons">
          <button className={listening ? 'mic active' : 'mic'} onClick={toggleMic}>
            {listening ? 'Stop' : 'Speak'}
          </button>
          <button onClick={getFeedback}>Get Feedback</button>
          <button className="secondary" onClick={reset}>Clear</button>
          <button className="secondary" onClick={next}>Next</button>
        </div>
        {listening && <p className="hint">Listening... speak your answer.</p>}
      </div>

      {feedback && (
        <div className="card feedback">
          <h3>Feedback</h3>
          <p className="score">{feedback.score} / 10</p>
          <div className="stats">
            <span>Words: {feedback.words}</span>
            <span>Sentences: {feedback.sentences}</span>
            <span>Filler words: {feedback.fillers}</span>
          </div>
          <ul>
            {feedback.tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;