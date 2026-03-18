import { config } from 'dotenv';
config();

import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserRole, UserSchema } from './schemas/user.schema';
import { Employee, EmployeeStatus, EmployeeSchema } from './schemas/employee.schema';
import { Department, DepartmentSchema } from './schemas/department.schema';
import { Attendance, AttendanceStatus, AttendanceSchema } from './schemas/attendance.schema';
import { Leave, LeaveType, LeaveStatus, LeaveSchema } from './schemas/leave.schema';
import { Payroll, PayrollStatus, PayrollSchema } from './schemas/payroll.schema';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/emp-management';

async function seed() {
  console.log('🌱 Starting database seed...');
  
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  const UserModel = mongoose.model<User>('User', UserSchema);
  const EmployeeModel = mongoose.model<Employee>('Employee', EmployeeSchema);
  const DepartmentModel = mongoose.model<Department>('Department', DepartmentSchema);
  const AttendanceModel = mongoose.model<Attendance>('Attendance', AttendanceSchema);
  const LeaveModel = mongoose.model<Leave>('Leave', LeaveSchema);
  const PayrollModel = mongoose.model<Payroll>('Payroll', PayrollSchema);

  // Clear existing data
  console.log('🧹 Clearing existing data...');
  await Promise.all([
    UserModel.deleteMany({}),
    EmployeeModel.deleteMany({}),
    DepartmentModel.deleteMany({}),
    AttendanceModel.deleteMany({}),
    LeaveModel.deleteMany({}),
    PayrollModel.deleteMany({}),
  ]);

  // Create Departments
  console.log('🏢 Creating departments...');
  const engineering = await DepartmentModel.create({
    name: 'Engineering',
    description: 'Software Development and IT',
  });
  const hr = await DepartmentModel.create({
    name: 'Human Resources',
    description: 'HR and Operations',
  });
  const marketing = await DepartmentModel.create({
    name: 'Marketing',
    description: 'Marketing and Sales',
  });

  const hashedAdminPassword = await bcrypt.hash('admin123', 12);
  const hashedUserPassword = await bcrypt.hash('user123', 12);

  // 1. Create Default Admin
  console.log('👑 Creating Admin user...');
  const adminEmp = await EmployeeModel.create({
    firstName: 'Super',
    lastName: 'Admin',
    email: 'admin@company.com',
    position: 'System Administrator',
    department: engineering._id,
    salary: 120000,
    joiningDate: new Date('2023-01-01'),
    status: EmployeeStatus.ACTIVE,
  });

  await UserModel.create({
    email: 'admin@company.com',
    password: hashedAdminPassword,
    role: UserRole.ADMIN,
    employeeId: adminEmp._id,
  });

  // 2. Create HR User
  console.log('👩‍💼 Creating HR user...');
  const hrEmp = await EmployeeModel.create({
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'hr@company.com',
    position: 'HR Manager',
    department: hr._id,
    salary: 80000,
    joiningDate: new Date('2023-03-15'),
    status: EmployeeStatus.ACTIVE,
  });

  await UserModel.create({
    email: 'hr@company.com',
    password: hashedUserPassword,
    role: UserRole.HR,
    employeeId: hrEmp._id,
  });

  // Assign Managers
  engineering.managerId = adminEmp._id as any;
  hr.managerId = hrEmp._id as any;
  await Promise.all([engineering.save(), hr.save()]);

  // 3. Create Employees
  console.log('👨‍💻 Creating sample employees...');
  const emps = [
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@company.com',
      position: 'Frontend Developer',
      department: engineering._id,
      salary: 60000,
      joiningDate: new Date('2023-06-01'),
    },
    {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@company.com',
      position: 'Backend Developer',
      department: engineering._id,
      salary: 65000,
      joiningDate: new Date('2023-07-10'),
    },
    {
      firstName: 'Mike',
      lastName: 'Johnson',
      email: 'mike@company.com',
      position: 'Marketing Specialist',
      department: marketing._id,
      salary: 50000,
      joiningDate: new Date('2023-08-20'),
    },
  ];

  const allEmployees = [adminEmp, hrEmp];

  for (const empData of emps) {
    const emp = await EmployeeModel.create({ ...empData, status: EmployeeStatus.ACTIVE });
    await UserModel.create({
      email: emp.email,
      password: hashedUserPassword,
      role: UserRole.EMPLOYEE,
      employeeId: emp._id,
    });
    allEmployees.push(emp);
  }

  // 4. Create Attendance, Leave, Payroll
  console.log('📅 Creating Attendance, Leave, and Payroll records...');
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  for (const emp of allEmployees) {
    // Attendance (last 5 days)
    for (let i = 1; i <= 5; i++) {
      const date = new Date(currentDate);
      date.setDate(currentDate.getDate() - i);
      const checkInDate = new Date(date);
      checkInDate.setHours(9, 0, 0, 0);
      const checkOutDate = new Date(date);
      checkOutDate.setHours(17, 0, 0, 0);

      await AttendanceModel.create({
        employeeId: emp._id,
        date: date,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        status: AttendanceStatus.PRESENT,
        hoursWorked: 8,
      });
    }

    // Leave
    await LeaveModel.create({
      employeeId: emp._id,
      type: LeaveType.CASUAL,
      startDate: new Date(currentYear, currentMonth - 1, 15),
      endDate: new Date(currentYear, currentMonth - 1, 16),
      status: LeaveStatus.APPROVED,
      reason: 'Personal work',
    });

    // Payroll
    const basicSalary = emp.salary / 12;
    const bonuses = basicSalary * 0.1;
    const deductions = basicSalary * 0.05;
    const taxDeduction = basicSalary * 0.1;
    const netPay = basicSalary + bonuses - deductions - taxDeduction;

    await PayrollModel.create({
      employeeId: emp._id,
      month: currentMonth,
      year: currentYear,
      basicSalary: basicSalary,
      bonuses: bonuses,
      deductions: deductions,
      taxDeduction: taxDeduction,
      netPay: netPay,
      unpaidLeaveDays: 0,
      workingDays: 22,
      status: PayrollStatus.GENERATED,
    });
  }

  console.log('✨ Database seeded successfully!');
  console.log('====================================');
  console.log('Admin: admin@company.com / admin123');
  console.log('HR: hr@company.com / user123');
  console.log('Employee: john@company.com / user123');
  console.log('====================================');

  await mongoose.disconnect();
}

seed().catch(console.error);
