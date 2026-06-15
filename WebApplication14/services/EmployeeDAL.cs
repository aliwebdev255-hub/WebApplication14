using Employee_managment.Models;
using PublicationDealersAPI.DBConnection;
using System.Collections.Generic;
using System.Data;

namespace EmployeeCrud.DAL
{
    public class EmployeeDAL
    {
        private AdoHelper _adoHelper;

        public EmployeeDAL()
        {
            _adoHelper = new AdoHelper();
        }

        // GET ALL EMPLOYEES
        public List<EmployeeModel> GetEmployees()
        {
            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_EmployeeCRUD",
                "@Action", "GETALL"
            );

            return AdoHelper.ConvertDataTable<EmployeeModel>(dt);
        }

        // GET EMPLOYEE BY ID
        public EmployeeModel GetEmployeeById(int id)
        {
            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_EmployeeCRUD",
                "@Action", "GETBYID",
                "@EmployeeId", id
            );

            if (dt.Rows.Count > 0)
            {
                return AdoHelper.ConvertDataTable<EmployeeModel>(dt)[0];
            }

            return null;
        }

        // INSERT / UPDATE
        public bool SaveEmployee(CreateEmployeeModel emp)
        {
            int row = _adoHelper.ExecNonQueryProc(
                "sp_EmployeeCRUD",
                "@Action", emp.EmployeeId == 0 ? "INSERT" : "UPDATE",
                "@EmployeeId", emp.EmployeeId,
                "@EmployeeName", emp.EmployeeName,
                "@FatherName", emp.FatherName,
                "@CNIC", emp.CNIC,
                "@DateOfBirth", emp.DateOfBirth,
                "@Gender", emp.Gender,
                "@PhoneNo", emp.PhoneNo,
                "@RoleId", emp.RoleId,
                "@SmsStatus", emp.SmsStatus,
               "@Image", emp.image
            );

            System.Diagnostics.Debug.WriteLine("Rows = " + row);

            return true;
        }
        // DELETE
        public bool DeleteEmployee(int id)
        {
            int row = _adoHelper.ExecNonQueryProc(
                "sp_EmployeeCRUD",
                "@Action", "DELETE",
                "@EmployeeId", id
            );

            return row > 0;
        }

        // REPORT DATA
        public DataTable GetEmployeeReport()
        {
            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_EmployeeReport"
            );

            return dt;
        }

        public DataTable GetEmployeeReportById(int employeeId)
        {
            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_EmployeeReportById",
                "@EmployeeId", employeeId
            );

            return dt;
        }


    }
}