/*
  # Create HR Management System

  1. New Tables
    - `employees`
      - `id` (uuid, primary key)
      - `employee_number` (text, unique)
      - `full_name` (text)
      - `email` (text)
      - `phone` (text)
      - `date_of_birth` (date)
      - `gender` (text)
      - `national_id` (text)
      - `passport_number` (text)
      - `nationality` (text)
      - `address` (text)
      - `position` (text)
      - `department` (text)
      - `hire_date` (date)
      - `contract_type` (text)
      - `employment_status` (text)
      - `basic_salary` (numeric)
      - `allowances` (numeric)
      - `bank_name` (text)
      - `bank_account` (text)
      - `emergency_contact_name` (text)
      - `emergency_contact_phone` (text)
      - `notes` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `attendance`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, foreign key)
      - `attendance_date` (date)
      - `check_in_time` (time)
      - `check_out_time` (time)
      - `total_hours` (numeric)
      - `status` (text) - present, absent, late, early_leave, half_day
      - `notes` (text)
      - `created_at` (timestamptz)

    - `leaves`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, foreign key)
      - `leave_type` (text) - annual, sick, emergency, unpaid
      - `start_date` (date)
      - `end_date` (date)
      - `total_days` (integer)
      - `reason` (text)
      - `status` (text) - pending, approved, rejected
      - `approved_by` (uuid, foreign key to profiles)
      - `approval_date` (date)
      - `notes` (text)
      - `created_at` (timestamptz)

    - `payroll`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, foreign key)
      - `month` (text)
      - `year` (integer)
      - `basic_salary` (numeric)
      - `allowances` (numeric)
      - `bonuses` (numeric)
      - `deductions` (numeric)
      - `overtime_hours` (numeric)
      - `overtime_amount` (numeric)
      - `total_salary` (numeric)
      - `payment_date` (date)
      - `payment_status` (text) - pending, paid
      - `payment_method` (text)
      - `notes` (text)
      - `created_at` (timestamptz)

    - `performance_reviews`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, foreign key)
      - `review_date` (date)
      - `review_period_start` (date)
      - `review_period_end` (date)
      - `reviewer_id` (uuid, foreign key to profiles)
      - `performance_score` (numeric)
      - `strengths` (text)
      - `areas_for_improvement` (text)
      - `goals` (text)
      - `comments` (text)
      - `status` (text) - draft, completed
      - `created_at` (timestamptz)

    - `work_shifts`
      - `id` (uuid, primary key)
      - `shift_name` (text)
      - `start_time` (time)
      - `end_time` (time)
      - `total_hours` (numeric)
      - `description` (text)
      - `is_active` (boolean)
      - `created_at` (timestamptz)

    - `employee_shifts`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, foreign key)
      - `shift_id` (uuid, foreign key)
      - `shift_date` (date)
      - `notes` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
*/

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number text UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text,
  phone text,
  date_of_birth date,
  gender text,
  national_id text,
  passport_number text,
  nationality text DEFAULT 'سعودي',
  address text,
  position text,
  department text,
  hire_date date DEFAULT CURRENT_DATE,
  contract_type text DEFAULT 'full_time',
  employment_status text DEFAULT 'active',
  basic_salary numeric DEFAULT 0,
  allowances numeric DEFAULT 0,
  bank_name text,
  bank_account text,
  emergency_contact_name text,
  emergency_contact_phone text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  attendance_date date NOT NULL DEFAULT CURRENT_DATE,
  check_in_time time,
  check_out_time time,
  total_hours numeric DEFAULT 0,
  status text DEFAULT 'present',
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, attendance_date)
);

-- Create leaves table
CREATE TABLE IF NOT EXISTS leaves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  leave_type text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_days integer DEFAULT 1,
  reason text,
  status text DEFAULT 'pending',
  approved_by uuid REFERENCES profiles(id),
  approval_date date,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create payroll table
CREATE TABLE IF NOT EXISTS payroll (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  month text NOT NULL,
  year integer NOT NULL,
  basic_salary numeric DEFAULT 0,
  allowances numeric DEFAULT 0,
  bonuses numeric DEFAULT 0,
  deductions numeric DEFAULT 0,
  overtime_hours numeric DEFAULT 0,
  overtime_amount numeric DEFAULT 0,
  total_salary numeric DEFAULT 0,
  payment_date date,
  payment_status text DEFAULT 'pending',
  payment_method text,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, month, year)
);

-- Create performance_reviews table
CREATE TABLE IF NOT EXISTS performance_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  review_date date DEFAULT CURRENT_DATE,
  review_period_start date,
  review_period_end date,
  reviewer_id uuid REFERENCES profiles(id),
  performance_score numeric DEFAULT 0,
  strengths text,
  areas_for_improvement text,
  goals text,
  comments text,
  status text DEFAULT 'draft',
  created_at timestamptz DEFAULT now()
);

-- Create work_shifts table
CREATE TABLE IF NOT EXISTS work_shifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_name text NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  total_hours numeric DEFAULT 8,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create employee_shifts table
CREATE TABLE IF NOT EXISTS employee_shifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  shift_id uuid REFERENCES work_shifts(id) ON DELETE CASCADE,
  shift_date date NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, shift_date)
);

-- Enable RLS
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shifts ENABLE ROW LEVEL SECURITY;

-- Create policies for employees
CREATE POLICY "Authenticated users can view employees"
  ON employees FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete employees"
  ON employees FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for attendance
CREATE POLICY "Authenticated users can view attendance"
  ON attendance FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert attendance"
  ON attendance FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update attendance"
  ON attendance FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete attendance"
  ON attendance FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for leaves
CREATE POLICY "Authenticated users can view leaves"
  ON leaves FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert leaves"
  ON leaves FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update leaves"
  ON leaves FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete leaves"
  ON leaves FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for payroll
CREATE POLICY "Authenticated users can view payroll"
  ON payroll FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert payroll"
  ON payroll FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update payroll"
  ON payroll FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete payroll"
  ON payroll FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for performance_reviews
CREATE POLICY "Authenticated users can view performance reviews"
  ON performance_reviews FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert performance reviews"
  ON performance_reviews FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update performance reviews"
  ON performance_reviews FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete performance reviews"
  ON performance_reviews FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for work_shifts
CREATE POLICY "Authenticated users can view work shifts"
  ON work_shifts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert work shifts"
  ON work_shifts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update work shifts"
  ON work_shifts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete work shifts"
  ON work_shifts FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for employee_shifts
CREATE POLICY "Authenticated users can view employee shifts"
  ON employee_shifts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert employee shifts"
  ON employee_shifts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update employee shifts"
  ON employee_shifts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete employee shifts"
  ON employee_shifts FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_employees_employee_number ON employees(employee_number);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(employment_status);
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON attendance(employee_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_leaves_employee_id ON leaves(employee_id);
CREATE INDEX IF NOT EXISTS idx_leaves_status ON leaves(status);
CREATE INDEX IF NOT EXISTS idx_payroll_employee_id ON payroll(employee_id);
CREATE INDEX IF NOT EXISTS idx_payroll_month_year ON payroll(month, year);
CREATE INDEX IF NOT EXISTS idx_performance_employee_id ON performance_reviews(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_shifts_employee_date ON employee_shifts(employee_id, shift_date);
