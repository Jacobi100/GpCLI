from calculator import calculate_gp, calculate_cgpa
from category import get_morale_message
from grading import convert_grade_point


def ask_positive_int(prompt):
    """Keep asking until the user enters a whole number greater than zero."""
    while True:
        try:
            value = int(input(prompt))
        except ValueError:
            print("Error. Please enter a whole number.")
            continue

        if value > 0:
            return value
        print("Error. The number must be greater than zero.")


def ask_grade(prompt):
    """Keep asking until the user enters a valid letter grade."""
    while True:
        grade = input(prompt)
        try:
            convert_grade_point(grade)
        except ValueError as error:
            print(f"Error. {error}")
        else:
            return grade


def ask_yes_no(prompt):
    """Keep asking until the user answers yes or no."""
    while True:
        answer = input(prompt).strip().lower()
        if answer in ("y", "yes"):
            return True
        if answer in ("n", "no"):
            return False
        print("Error. Please enter y or n.")


def course_details():
    """Collect course details from the user and return them as a list of dictionaries."""
    courses = []
    num_of_courses = ask_positive_int("How many courses are you offering? ")

    for _ in range(num_of_courses):
        course_code = input("Enter course code (e.g. MTH101): ")
        course_unit = ask_positive_int(f"Enter course unit for {course_code}: ")
        course_grade = ask_grade("Enter your grade: ")
        courses.append({
            "course_code": course_code,
            "course_units": course_unit,
            "grade": course_grade,
        })

    return courses


def main():
    print("Calculate your GP & CGPA\ninstantly and correctly.")
    semester1_courses = course_details()
    gpa = calculate_gp(semester1_courses)

    total_units = sum(course["course_units"] for course in semester1_courses)
    print("Calculation complete")
    print(f"Your GPA is {gpa}\nout of 5.00\nBased on {len(semester1_courses)} courses and {total_units} total units")
    

    check_cgpa = ask_yes_no("Do you want to check your cumulative grade point average for the session? (y/n): ")
    if check_cgpa:
        semester2_courses = course_details()
        cgpa = calculate_cgpa(semester1_courses, semester2_courses)
        print(f"Your CGPA for the session is \n{cgpa}")
        print(get_morale_message(cgpa))


if __name__ == "__main__":
    main()
