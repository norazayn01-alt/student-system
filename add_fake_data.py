import psycopg2
from faker import Faker
import random
from datetime import datetime, timedelta

fake = Faker()

# ===============================
# PostgreSQL bilan bog'lanish
# ===============================
conn = psycopg2.connect(
    dbname="edu_center",
    user="postgres",
    password="admin",
    host="localhost",  # yoki Docker host
    port="5432"
)
cur = conn.cursor()

# ===============================
# 1. Courses qo'shish
# ===============================
course_levels = ['beginner', 'elementary', 'intermediate', 'advanced']
course_names = ['Mathematics', 'English', 'Programming', 'Physics', 'Chemistry']

for name in course_names:
    cur.execute("""
        INSERT INTO courses (course_name, description, duration, price, level)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING course_id
    """, (
        name,
        fake.sentence(nb_words=6),
        f"{random.randint(1,6)} months",
        random.randint(100, 1000),
        random.choice(course_levels)
    ))

# ===============================
# 2. Teachers qo'shish
# ===============================
employment_types = ['full_time', 'part_time']
teacher_ids = []

for _ in range(20):
    cur.execute("""
        INSERT INTO teachers (full_name, phone, email, address, hire_date, specialization, salary, employment_type)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING teacher_id
    """, (
        fake.name(),
        fake.phone_number(),
        fake.unique.email(),
        fake.address(),
        fake.date_between(start_date='-5y', end_date='today'),
        random.choice(course_names),
        round(random.uniform(500, 2000), 2),
        random.choice(employment_types)
    ))
    teacher_ids.append(cur.fetchone()[0])

# ===============================
# 3. Students qo'shish
# ===============================
student_statuses = ['active', 'inactive']
student_ids = []

for _ in range(50):
    cur.execute("""
        INSERT INTO students (full_name, gender, date_of_birth, phone, address, email, registration_date, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING student_id
    """, (
        fake.name(),
        random.choice(['male', 'female']),
        fake.date_of_birth(minimum_age=18, maximum_age=35),
        fake.phone_number(),
        fake.address(),
        fake.unique.email(),
        fake.date_between(start_date='-2y', end_date='today'),
        random.choice(student_statuses)
    ))
    student_ids.append(cur.fetchone()[0])

# ===============================
# 4. Groups qo'shish
# ===============================
group_statuses = ['planned', 'active', 'finished']
cur.execute("SELECT course_id FROM courses")
course_ids = [row[0] for row in cur.fetchall()]
group_ids = []

for i in range(20):
    course_id = random.choice(course_ids)
    teacher_id = random.choice(teacher_ids)
    start_date = fake.date_between(start_date='-1y', end_date='today')
    end_date = start_date + timedelta(days=random.randint(30, 180))
    cur.execute("""
        INSERT INTO groups (group_name, course_id, teacher_id, start_date, end_date, room_number, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        RETURNING group_id
    """, (
        f"Group {i+1}",
        course_id,
        teacher_id,
        start_date,
        end_date,
        random.randint(100, 500),
        random.choice(group_statuses)
    ))
    group_ids.append(cur.fetchone()[0])

# ===============================
# 5. Enrollments qo'shish
# ===============================
enrollment_ids = []

for student_id in student_ids:
    group_id = random.choice(group_ids)
    enrollment_date = fake.date_between(start_date='-1y', end_date='today')
    cur.execute("""
        INSERT INTO enrollments (student_id, group_id, enrollment_date)
        VALUES (%s, %s, %s)
        RETURNING enrollment_id
    """, (student_id, group_id, enrollment_date))
    enrollment_ids.append(cur.fetchone()[0])

# ===============================
# 6. Attendance qo'shish
# ===============================
attendance_statuses = ['present', 'absent', 'late']

for enrollment_id in enrollment_ids:
    for _ in range(5):  # har enrollment uchun 5 kun attendance
        attendance_date = fake.date_between(start_date='-60d', end_date='today')
        cur.execute("""
            INSERT INTO attendance (enrollment_id, attendance_date, status)
            VALUES (%s, %s, %s)
        """, (enrollment_id, attendance_date, random.choice(attendance_statuses)))

# ===============================
# 7. Payment qo'shish
# ===============================
for enrollment_id in enrollment_ids:
    cur.execute("""
        INSERT INTO payment (enrollment_id, payment_date, amount)
        VALUES (%s, %s, %s)
    """, (
        enrollment_id,
        fake.date_between(start_date='-1y', end_date='today'),
        round(random.uniform(100, 1000), 2)
    ))

# ===============================
# Commit va Close
# ===============================
conn.commit()
cur.close()
conn.close()

print("Databasega 50+ fake ma'lumot muvaffaqiyatli qo'shildi ✅")
