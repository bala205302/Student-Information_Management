export interface Subject {
  name: string;
  marks: number;
}

export interface Student {
  _id?: string;
  studentId: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: Date;
  subjects: Subject[];
  createdAt?: Date;
  updatedAt?: Date;
  highestMark?: number;
  averageMarks?: number;
}

export interface StudentResponse {
  students: Student[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface StudentStats {
  subjectAverages: SubjectAverage[];
  overallStats: {
    totalStudents: number;
    overallAverage: number;
    highestAverage: number;
    lowestAverage: number;
  };
}

export interface SubjectAverage {
  _id: string;
  averageMarks: number;
  maxMarks: number;
  minMarks: number;
  totalStudents: number;
}

export interface HighestMarksBySubject {
  _id: string;
  maxMarks: number;
  topStudents: {
    studentId: string;
    name: string;
    marks: number;
  }[];
}