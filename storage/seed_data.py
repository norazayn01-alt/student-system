import os
import sys
import random
from datetime import datetime, timedelta

# Add root folder to path so we can import models and storage
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models import Student
from storage import Storage
from utils.security import hash_password

# Sample Uzbek names to create realistic student data
FIRST_NAMES_MALE = ["Jasur", "Sardor", "Anvar", "Otabek", "Farruh", "Shohruh", "Diyor", "Rustam", "Bekzod", "Suhrob", "Bobur", "Javohir", "Dilshod", "Alisher", "Sanjar"]
LAST_NAMES_MALE = ["Alimov", "Karimov", "Umarov", "Rahimov", "Solihor", "Tursunov", "Toshpulatov", "Yuldashev", "Mirzayev", "Abdullayev", "Usmonov", "Eshonov", "Sadullayev"]

FIRST_NAMES_FEMALE = ["Madina", "Nigora", "Shaxnoza", "Lola", "Guli", "Zilola", "Sevara", "Asal", "Durdona", "Feruza", "Rayhon", "Kamola", "Malika", "Zarina", "Nodira"]
LAST_NAMES_FEMALE = ["Karimova", "Aliyeva", "Sultonova", "Umarova", "Tursunova", "Rustamova", "Ismoilova", "Ahrorova", "Hasanova", "Dadajonova", "Akramova"]

SUBJECTS = ["Programming", "Full stack", "Syber Security", "Mathematics", "English", "Physics"]
ATTENDANCE_STATUSES = ["keldi", "kelmadi", "sababli"]
CLASSES = ["9-A", "10-B", "11-C"]

def generate_fake_students(count=40):
    storage = Storage()
    
    # 1. Clean up old non-default generated test users to start fresh
    default_usernames = {"admin", "Shahzoda", "teacher", "teacher2", "teacher3", "student"}
    to_remove = [uname for uname in storage.users if uname not in default_usernames]
    for uname in to_remove:
        del storage.users[uname]
    print(f"Cleared {len(to_remove)} old test users.")
    storage.save_data()
    
    # Let's find existing student IDs to prevent duplicates
    existing_student_ids = set()
    for user in storage.users.values():
        if isinstance(user, Student):
            existing_student_ids.add(user.student_id)
            
    # Generate new students
    new_students_added = 0
    while new_students_added < count:
        gender = random.choice(["male", "female"])
        if gender == "male":
            first_name = random.choice(FIRST_NAMES_MALE)
            last_name = random.choice(LAST_NAMES_MALE)
        else:
            first_name = random.choice(FIRST_NAMES_FEMALE)
            last_name = random.choice(LAST_NAMES_FEMALE)
            
        full_name = f"{first_name} {last_name}"
        username = f"{first_name.lower()}_{random.randint(100, 999)}"
        
        # Prevent username duplicate
        if storage.get_user(username):
            continue
            
        student_id = f"STU{random.randint(1000, 9999)}"
        # Prevent student_id duplicate
        if student_id in existing_student_ids:
            continue
            
        # Select random class group
        class_group = random.choice(CLASSES)
        
        # Create student object
        user_id = f"user_{len(storage.users) + 1}"
        student = Student(
            user_id=user_id,
            username=username,
            password="student123", # Raw password, storage.add_user will hash it automatically
            full_name=full_name,
            student_id=student_id,
            created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            class_group=class_group
        )
        
        # Add random grades (between 2 and 6 grades per student)
        num_grades = random.randint(2, 6)
        for _ in range(num_grades):
            subject = random.choice(SUBJECTS)
            grade = round(random.uniform(50.0, 100.0), 1)
            # Add grades in the last 30 days
            grade_date = (datetime.now() - timedelta(days=random.randint(1, 30))).strftime("%Y-%m-%d")
            student.add_grade(subject, grade, grade_date)
            
        # Add random attendance (between 5 and 15 entries)
        num_attendance = random.randint(5, 15)
        for i in range(num_attendance):
            # Most attendances should be "keldi" to keep the average high
            status = random.choices(ATTENDANCE_STATUSES, weights=[80, 15, 5], k=1)[0]
            att_date = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
            student.add_attendance(att_date, status)
            
        # Save to storage
        storage.add_user(student)
        existing_student_ids.add(student_id)
        new_students_added += 1
        print(f"Added: {full_name} (@{username}) - ID: {student_id} - Class: {class_group}")

    # Log action
    storage.log_action("Tizim", f"40 ta yangi klasslarga taqsimlangan fake talaba ma'lumotlari qo'shildi")
    print(f"Muvaffaqiyatli: {count} ta talaba ma'lumotlar bazasiga qo'shildi ✅")

if __name__ == "__main__":
    generate_fake_students(40)
