using System;
using System.ComponentModel.DataAnnotations;

namespace Employee_managment.Models
{
    public class EmployeeModel
    {
        public int EmployeeId { get; set; }

        public string EmployeeName { get; set; }

        public string FatherName { get; set; }

        public string CNIC { get; set; }

        public DateTime? DateOfBirth { get; set; }

        public string Gender { get; set; }

        public string PhoneNo { get; set; }

        public int? RoleId { get; set; }

        public string SmsStatus { get; set; }

        public string RoleName { get; set; }

        public string Description { get; set; }
        public byte[] image { get; set; }
    }

    // Create Employee Model

    public class CreateEmployeeModel
    {
        public int EmployeeId { get; set; }

        [StringLength(50, ErrorMessage = "Employee Name too long")]
        public string EmployeeName { get; set; }

        [StringLength(50, ErrorMessage = "Father Name too long")]
        public string FatherName { get; set; }

        [Required(ErrorMessage = "CNIC is required")]
        [StringLength(20)]
        [RegularExpression(@"^[0-9]{5}-[0-9]{7}-[0-9]{1}$|^[0-9]{13}$",
            ErrorMessage = "CNIC format. Use 00000-0000000-0 or 13 digits")]
        public string CNIC { get; set; }

        public DateTime? DateOfBirth { get; set; }

        public string Gender { get; set; }

        [Required(ErrorMessage = "Phone number is required")]
        [RegularExpression(@"^\+923[0-9]{9}$",
            ErrorMessage = "Phone format must be like +923XXXXXXXXX")]
        public string PhoneNo { get; set; }

        public int RoleId { get; set; }

        public string SmsStatus { get; set; }
        public byte[] image { get; set; }
    }
}