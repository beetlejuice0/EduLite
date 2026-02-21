const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

const CURRICULUM = {
  1: {
    subjects: {
      Mathematics: ['Numbers 1-100', 'Addition & Subtraction', 'Shapes', 'Measurement', 'Patterns'],
      English: ['Alphabet', 'Phonics', 'Simple Words', 'Reading Short Stories', 'Writing Sentences'],
      Science: ['Living & Non-Living Things', 'Plants', 'Animals', 'Water', 'Sky & Weather'],
      'Social Studies': ['Family', 'School', 'Community', 'Seasons', 'Basic Geography'],
      'Hindi': ['Varnamala', 'Swar & Vyanjan', 'Simple Words', 'Short Stories', 'Writing']
    }
  },
  2: {
    subjects: {
      Mathematics: ['Numbers to 1000', 'Addition with Carrying', 'Subtraction', 'Multiplication Intro', 'Simple Fractions'],
      English: ['Grammar Basics', 'Nouns & Verbs', 'Simple Sentences', 'Reading Comprehension', 'Creative Writing'],
      Science: ['Human Body Basics', 'Food & Nutrition', 'Air & Water', 'Plants & Their Parts', 'Simple Machines'],
      'Social Studies': ['Our Country', 'Maps Basics', 'Occupations', 'Transport', 'Festivals'],
      'Hindi': ['Matra', 'Short Poems', 'Kahaniyan', 'Varnmala Review', 'Vyakaran Basics']
    }
  },
  3: {
    subjects: {
      Mathematics: ['4-Digit Numbers', 'Multiplication Tables', 'Division', 'Fractions', 'Time & Calendar'],
      English: ['Parts of Speech', 'Tenses', 'Paragraph Writing', 'Comprehension', 'Punctuation'],
      Science: ['States of Matter', 'Force & Motion', 'Plants Growth', 'Ecosystem', 'Earth & Universe'],
      'Social Studies': ['Ancient Civilizations', 'Government Basics', 'Natural Resources', 'Maps & Directions', 'Economy Intro'],
      'Hindi': ['Sandhi & Samas', 'Kavita', 'Gadyansh', 'Patra Lekhan', 'Muhavare']
    }
  },
  4: {
    subjects: {
      Mathematics: ['Large Numbers', 'Decimals', 'Geometry Basics', 'Data Handling', 'Word Problems'],
      English: ['Advanced Grammar', 'Essay Writing', 'Poetry Appreciation', 'Letter Writing', 'Literature Basics'],
      Science: ['Electricity', 'Light & Shadow', 'Food Chains', 'Rocks & Minerals', 'Solar System'],
      'Social Studies': ['Indian History', 'Physical Geography', 'Climate', 'Industries', 'Culture & Heritage'],
      'Hindi': ['Anuched Lekhan', 'Sahitya', 'Vyakaran Vistaar', 'Suchna Lekhan', 'Natya Sanchay']
    }
  },
  5: {
    subjects: {
      Mathematics: ['Percentages', 'Ratio & Proportion', 'Area & Perimeter', 'Integers', 'Statistics'],
      English: ['Creative Writing', 'Drama & Theatre', 'Novel Reading', 'Formal Writing', 'Research Skills'],
      Science: ['Microorganisms', 'Reproduction in Plants', 'Environmental Issues', 'Energy Sources', 'Matter & Materials'],
      'Social Studies': ['Medieval History', 'World Geography', 'Democracy', 'Economic Activities', 'Communication'],
      'Hindi': ['Katha Sahitya', 'Prayojanmulak Hindi', 'Kavya Shastra', 'Vivaran Lekhan', 'Anuwad']
    }
  },
  6: {
    subjects: {
      Mathematics: ['Algebra Basics', 'Linear Equations', 'Basic Geometry', 'Mensuration', 'Data & Probability'],
      English: ['Advanced Literature', 'Essay Types', 'Debate Skills', 'Media Literacy', 'Advanced Grammar'],
      Science: ['Cell Biology', 'Motion & Measurement', 'Light', 'Heat', 'Separation Methods'],
      'Social Studies': ['Ancient India', 'World in Ancient Times', 'Globe & Maps', 'Major Domains', 'Our Country India'],
      'Hindi': ['Vasant Bhag', 'Durva', 'Bal Ram Katha', 'Vyakaran', 'Rachna'],
      Mathematics: ['Number System', 'HCF & LCM', 'Fractions & Decimals', 'Basic Algebra', 'Geometry'],
    }
  },
  7: {
    subjects: {
      Mathematics: ['Integers', 'Fractions & Decimals', 'Data Handling', 'Simple Equations', 'Lines & Angles'],
      English: ['Literature Analysis', 'Formal Writing', 'Grammar Mastery', 'Public Speaking', 'Research Writing'],
      Science: ['Nutrition', 'Heat', 'Acids & Bases', 'Physical & Chemical Changes', 'Weather & Climate'],
      'Social Studies': ['Tracing Changes', 'New Kings', 'Delhi Sultans', 'Mughal Empire', 'Tribes & Nomads'],
      'Hindi': ['Mahabharat', 'Kavita', 'Gadya Sanchay', 'Patra', 'Nibandh']
    }
  },
  8: {
    subjects: {
      Mathematics: ['Rational Numbers', 'Linear Equations', 'Quadrilaterals', 'Cubes & Cube Roots', 'Mensuration'],
      English: ['Literature & Poetry', 'Advanced Writing', 'Comprehension Skills', 'Grammar Review', 'Presentation Skills'],
      Science: ['Crop Production', 'Microorganisms', 'Force & Pressure', 'Chemical Effects of Current', 'Stars & Solar System'],
      'Social Studies': ['French Revolution', 'Tribals & Dikus', 'Law & Justice', 'Judiciary', 'Industries'],
      'Hindi': ['Bharat ki Khoj', 'Vasant III', 'Durva', 'Vyakaran', 'Lekhan']
    }
  },
  9: {
    subjects: {
      Mathematics: ['Number Systems', 'Polynomials', 'Coordinate Geometry', 'Linear Equations', 'Triangles'],
      English: ['Beehive Literature', 'Moments', 'Writing Skills', 'Grammar', 'Reading Comprehension'],
      Science: ['Matter in Our Surroundings', 'Atoms & Molecules', 'Cell Biology', 'Tissues', 'Motion'],
      'Social Studies': ['French Revolution', 'Russian Revolution', 'Forest & Wildlife', 'Electoral Politics', 'Poverty'],
      'Hindi': ['Kshitij', 'Sparsh', 'Kritika', 'Sanchayan', 'Vyakaran']
    }
  },
  10: {
    subjects: {
      Mathematics: ['Real Numbers', 'Polynomials', 'Pair of Linear Equations', 'Quadratic Equations', 'Trigonometry', 'Statistics', 'Probability'],
      English: ['First Flight', 'Footprints Without Feet', 'Writing Skills', 'Grammar', 'Reading Comprehension'],
      Science: ['Chemical Reactions', 'Acids Bases Salts', 'Metals & Non-Metals', 'Life Processes', 'Electricity', 'Light', 'Heredity'],
      'Social Studies': ['Nationalism', 'Federalism', 'Gender & Religion', 'Money & Credit', 'Globalization'],
      'Hindi': ['Kshitij II', 'Sparsh II', 'Kritika II', 'Sanchayan II', 'Vyakaran']
    }
  }
};

router.get('/', authMiddleware, (req, res) => {
  const grades = Array.from({ length: 10 }, (_, i) => ({
    grade: i + 1,
    label: `Grade ${i + 1}`,
    subjects: Object.keys(CURRICULUM[i + 1].subjects)
  }));
  res.json({ grades });
});

router.get('/:grade/subjects', authMiddleware, (req, res) => {
  const grade = parseInt(req.params.grade);
  if (!CURRICULUM[grade]) return res.status(404).json({ message: 'Grade not found' });
  res.json({ grade, subjects: Object.keys(CURRICULUM[grade].subjects) });
});

router.get('/:grade/subjects/:subject/topics', authMiddleware, (req, res) => {
  const grade = parseInt(req.params.grade);
  const subject = decodeURIComponent(req.params.subject);
  if (!CURRICULUM[grade]) return res.status(404).json({ message: 'Grade not found' });
  const topics = CURRICULUM[grade].subjects[subject];
  if (!topics) return res.status(404).json({ message: 'Subject not found' });
  res.json({ grade, subject, topics });
});

module.exports = router;