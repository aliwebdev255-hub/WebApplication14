using System;
using System.ComponentModel.DataAnnotations;

namespace Employee_managment.Models
{
    public class AcademicRecord
    {
        public int Id { get; set; }

        public int EmployeeId { get; set; }

        public string EmployeeName { get; set; }

        public string Qualification { get; set; }

        public string Institution { get; set; }

        public string MajorSubjects { get; set; }

        public string Grade { get; set; }

        public string Country { get; set; }

        public string City { get; set; }

        public decimal? Percentage { get; set; }

        public int? PassingYear { get; set; }

        public decimal? CGPA { get; set; }

        public string DocumentImage { get; set; }

    }
}