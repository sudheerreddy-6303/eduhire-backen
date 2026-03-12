require('dotenv').config({ path: '../.env' });
const { connectDB } = require('../config/db');
const User = require('../models/User');
const School = require('../models/School');
const Job = require('../models/Job');
const Teacher = require('../models/Teacher');

const seed = async () => {
  await connectDB();
  console.log('Seeding database...');

  // Create sample schools
  const schoolData = [
    { name: 'Delhi Public School Admin', email: 'admin@dps.edu', institutionName: 'Delhi Public School', city: 'New Delhi', state: 'Delhi', type: 'school', isVerified: true },
    { name: "St. Mary's Admin", email: 'admin@stmarys.edu', institutionName: "St. Mary's College", city: 'Mumbai', state: 'Maharashtra', type: 'college', isVerified: true },
    { name: 'NIT Admin', email: 'admin@nit.edu', institutionName: 'National Institute of Technology', city: 'Bangalore', state: 'Karnataka', type: 'university', isVerified: true },
    { name: 'KV Admin', email: 'admin@kv.edu', institutionName: 'Kendriya Vidyalaya', city: 'Chennai', state: 'Tamil Nadu', type: 'school', isVerified: false },
  ];

  const schools = [];
  for (const s of schoolData) {
    const [user] = await User.findOrCreate({
      where: { email: s.email },
      defaults: { name: s.name, email: s.email, password: 'password123', role: 'school' }
    });
    const [school] = await School.findOrCreate({
      where: { userId: user.id },
      defaults: { userId: user.id, institutionName: s.institutionName, city: s.city, state: s.state, type: s.type, isVerified: s.isVerified }
    });
    schools.push({ user, school });
  }

  // Create sample jobs
  const jobsData = [
    { title: 'Mathematics Teacher', subject: 'Mathematics', description: 'We are looking for an enthusiastic Mathematics teacher to join our dedicated team. The ideal candidate will have a strong foundation in mathematical concepts and a passion for teaching.', location: 'New Delhi', jobType: 'Full-time', salaryMin: 45000, salaryMax: 60000, experienceRequired: 2, vacancies: 2, requirements: ['B.Ed in Mathematics', 'Minimum 2 years experience', 'Strong communication skills'], responsibilities: ['Prepare and deliver engaging lessons', 'Assess student performance', 'Maintain classroom discipline'] },
    { title: 'English Literature Teacher', subject: 'English', description: 'St. Mary\'s College seeks a passionate English Literature teacher to inspire students with a love of reading, writing, and critical thinking.', location: 'Mumbai', jobType: 'Full-time', salaryMin: 40000, salaryMax: 55000, experienceRequired: 1, vacancies: 1, requirements: ['MA in English Literature', 'B.Ed preferred', 'Excellent communication'], responsibilities: ['Teach English literature and language', 'Conduct creative writing workshops', 'Organize literary events'] },
    { title: 'Physics Lecturer', subject: 'Physics', description: 'NIT Bangalore is seeking an experienced Physics Lecturer for undergraduate students. The role involves teaching, research supervision, and curriculum development.', location: 'Bangalore', jobType: 'Full-time', salaryMin: 70000, salaryMax: 90000, experienceRequired: 5, vacancies: 1, requirements: ['M.Sc / PhD in Physics', 'Minimum 5 years teaching experience', 'Research publications preferred'], responsibilities: ['Deliver lectures for undergraduate courses', 'Supervise lab sessions', 'Guide student research projects'] },
    { title: 'Primary School Teacher', subject: 'Social Studies', description: 'KV Chennai is looking for a compassionate and creative Primary School Teacher to foster a love of learning in young students.', location: 'Chennai', jobType: 'Full-time', salaryMin: 35000, salaryMax: 45000, experienceRequired: 0, vacancies: 3, requirements: ['B.Ed', 'Patient and creative personality', 'Good classroom management'], responsibilities: ['Teach multiple subjects to primary students', 'Organize classroom activities', 'Communicate with parents regularly'] },
    { title: 'Computer Science Teacher', subject: 'Computer Science', description: 'Join our tech-forward school and help students develop coding and computational thinking skills for the future.', location: 'Hyderabad', jobType: 'Full-time', salaryMin: 50000, salaryMax: 70000, experienceRequired: 2, vacancies: 1, requirements: ['B.Tech/MCA with B.Ed', 'Proficiency in Python, Java', 'Passion for tech education'], responsibilities: ['Teach programming languages and concepts', 'Set up computer labs', 'Prepare students for tech olympiads'] },
    { title: 'Chemistry Lecturer', subject: 'Chemistry', description: 'Looking for an experienced Chemistry lecturer to teach advanced topics and mentor students in laboratory techniques.', location: 'Pune', jobType: 'Part-time', salaryMin: 30000, salaryMax: 45000, experienceRequired: 3, vacancies: 2, requirements: ['M.Sc Chemistry', 'Lab safety knowledge', 'Good analytical skills'], responsibilities: ['Teach organic and inorganic chemistry', 'Conduct practical sessions', 'Prepare question papers'] },
  ];

  for (let i = 0; i < jobsData.length; i++) {
    const { user, school } = schools[i % schools.length];
    await Job.findOrCreate({
      where: { title: jobsData[i].title, schoolId: school.id },
      defaults: { ...jobsData[i], schoolId: school.id, postedById: user.id, status: 'active' }
    });
  }

  // Sample teacher
  const [teacherUser] = await User.findOrCreate({
    where: { email: 'teacher@demo.com' },
    defaults: { name: 'Priya Sharma', email: 'teacher@demo.com', password: 'password123', role: 'teacher' }
  });
  await Teacher.findOrCreate({
    where: { userId: teacherUser.id },
    defaults: { userId: teacherUser.id, phone: '9876543210', location: 'New Delhi', bio: 'Experienced Mathematics teacher with 5 years of teaching excellence.', subjects: ['Mathematics', 'Science'], experience: 5, profileViews: 24 }
  });

  console.log('✅ Seed complete!');
  console.log('Demo Accounts:');
  console.log('  Teacher — email: teacher@demo.com  | password: password123');
  console.log('  School  — email: admin@dps.edu     | password: password123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });

// NOTE: The seeder already handles admin creation below via the existing code.
// Just ensure you also run: node seeders/createAdmin.js
