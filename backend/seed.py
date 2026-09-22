from app.core.security import hash_password
from app.database import SessionLocal
from app.models.application import Application
from app.models.candidate import Candidate
from app.models.job import Job
from app.models.user import User

PASSWORD = 'password123'

recruiter_accounts = [
    {'email': 'recruiter1@test.com', 'role': 'recruiter'},
    {'email': 'recruiter2@test.com', 'role': 'recruiter'},
]

candidate_accounts = [
    {
        'email': 'candidate1@test.com',
        'role': 'candidate',
        'name': 'Aisha Patel',
        'contact_info': 'aisha.patel@email.com • +1-555-0142',
        'skills': ['Python', 'SQL', 'FastAPI', 'Django'],
        'education': [
            {'degree': 'BSc Computer Science', 'institution': 'University of Texas', 'year': '2021'},
        ],
        'experience': [
            {
                'title': 'Backend Engineer',
                'company': 'CloudNova',
                'years': '2 years',
                'description': 'Built APIs and data pipelines for customer analytics products.',
            }
        ],
        'resume_text': 'Python backend engineer with experience in FastAPI, SQL, and ETL pipelines.',
    },
    {
        'email': 'candidate2@test.com',
        'role': 'candidate',
        'name': 'Daniel Brooks',
        'contact_info': 'daniel.brooks@email.com • +1-555-0134',
        'skills': ['React', 'JavaScript', 'TypeScript', 'Node.js'],
        'education': [
            {'degree': 'BSc Information Systems', 'institution': 'Georgia Tech', 'year': '2020'},
        ],
        'experience': [
            {
                'title': 'Frontend Developer',
                'company': 'PixelForge',
                'years': '3 years',
                'description': 'Developed responsive web experiences and reusable UI components.',
            }
        ],
        'resume_text': 'Frontend developer focused on React, TypeScript, and building intuitive web apps.',
    },
    {
        'email': 'candidate3@test.com',
        'role': 'candidate',
        'name': 'Maria Gomez',
        'contact_info': 'maria.gomez@email.com • +1-555-0176',
        'skills': ['Java', 'Spring Boot', 'SQL', 'Microservices'],
        'education': [
            {'degree': 'BEng Software Engineering', 'institution': 'University of Barcelona', 'year': '2022'},
        ],
        'experience': [
            {
                'title': 'Java Developer',
                'company': 'Horizon Labs',
                'years': '2 years',
                'description': 'Worked on enterprise services, REST APIs, and Spring-based integrations.',
            }
        ],
        'resume_text': 'Java engineer with hands-on experience in Spring Boot, APIs, and relational databases.',
    },
]

jobs = [
    {
        'recruiter_email': 'recruiter1@test.com',
        'title': 'Backend Developer',
        'description': 'Build and maintain robust backend services powering our application platform.',
        'required_skills': ['Python', 'FastAPI', 'SQL', 'REST APIs'],
        'min_experience': 2,
        'location': 'Remote',
        'employment_type': 'Full-time',
    },
    {
        'recruiter_email': 'recruiter1@test.com',
        'title': 'Frontend Developer',
        'description': 'Create fast, responsive frontend experiences and improve user flows.',
        'required_skills': ['React', 'JavaScript', 'CSS', 'UI Design'],
        'min_experience': 1,
        'location': 'New York',
        'employment_type': 'Full-time',
    },
    {
        'recruiter_email': 'recruiter2@test.com',
        'title': 'Full Stack Intern',
        'description': 'Support product development across frontend and backend with mentorship from senior engineers.',
        'required_skills': ['JavaScript', 'React', 'Python', 'Problem Solving'],
        'min_experience': 0,
        'location': 'Austin',
        'employment_type': 'Internship',
    },
    {
        'recruiter_email': 'recruiter2@test.com',
        'title': 'Data Analyst',
        'description': 'Analyze product metrics, generate dashboards, and transform raw data into insights.',
        'required_skills': ['SQL', 'Python', 'Analytics', 'Excel'],
        'min_experience': 2,
        'location': 'Remote',
        'employment_type': 'Part-time',
    },
]


def create_seed_data():
    db = SessionLocal()
    try:
        created_users = 0
        created_candidates = 0
        created_jobs = 0

        recruiter_user_map = {}
        for recruiter in recruiter_accounts:
            user = db.query(User).filter(User.email == recruiter['email']).first()
            if not user:
                user = User(
                    email=recruiter['email'],
                    password_hash=hash_password(PASSWORD),
                    role=recruiter['role'],
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                created_users += 1
            recruiter_user_map[recruiter['email']] = user

        for candidate in candidate_accounts:
            user = db.query(User).filter(User.email == candidate['email']).first()
            if not user:
                user = User(
                    email=candidate['email'],
                    password_hash=hash_password(PASSWORD),
                    role=candidate['role'],
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                created_users += 1

            existing_candidate = db.query(Candidate).filter(Candidate.user_id == user.id).first()
            if not existing_candidate:
                candidate_profile = Candidate(
                    user_id=user.id,
                    name=candidate['name'],
                    contact_info=candidate['contact_info'],
                    skills=candidate['skills'],
                    education=candidate['education'],
                    experience=candidate['experience'],
                    resume_text=candidate['resume_text'],
                )
                db.add(candidate_profile)
                db.commit()
                created_candidates += 1

        for job_data in jobs:
            recruiter = recruiter_user_map.get(job_data['recruiter_email'])
            if not recruiter:
                continue

            existing_job = (
                db.query(Job)
                .filter(Job.recruiter_id == recruiter.id, Job.title == job_data['title'])
                .first()
            )
            if not existing_job:
                job = Job(
                    recruiter_id=recruiter.id,
                    title=job_data['title'],
                    description=job_data['description'],
                    required_skills=job_data['required_skills'],
                    min_experience=job_data['min_experience'],
                    location=job_data['location'],
                    employment_type=job_data['employment_type'],
                    status='open',
                )
                db.add(job)
                db.commit()
                created_jobs += 1

        print(f'Created users: {created_users}')
        print(f'Created candidates: {created_candidates}')
        print(f'Created jobs: {created_jobs}')
        print('Seed script completed successfully.')
    finally:
        db.close()


if __name__ == '__main__':
    create_seed_data()
