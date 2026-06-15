using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace WebApplication14.Models
{
    public class EmployeeReportModel
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public string FatherName { get; set; }
        public string CNIC { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string Gender { get; set; }
        public string PhoneNo { get; set; }
        //public string SmsStatus { get; set; }
        //public string RoleName { get; set; }
        //public string RoleDescription { get; set; }


    }
}