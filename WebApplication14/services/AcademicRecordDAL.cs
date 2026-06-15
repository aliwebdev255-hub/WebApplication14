using Employee_managment.Models;
using PublicationDealersAPI.DBConnection;
using System.Collections.Generic;
using System.Data;

namespace EmployeeCrud.DAL
{
    public class AcademicRecordDAL
    {
        private AdoHelper _adoHelper;

        public AcademicRecordDAL()
        {
            _adoHelper = new AdoHelper();
        }

        // GET ALL RECORDS
        public List<AcademicRecord> GetAcademicRecords(int? employeeId = null)
        {
            List<object> args = new List<object> { "@Action", "GETALL" };
            if (employeeId.HasValue)
            {
                args.Add("@EmployeeId");
                args.Add(employeeId.Value);
            }

            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_AcademicRecord_CRUD",
                args.ToArray()
            );

            return AdoHelper.ConvertDataTable<AcademicRecord>(dt);
        }

        // GET BY ID
        public AcademicRecord GetAcademicRecordById(int id)
        {
            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_AcademicRecord_CRUD",
                "@Action", "GETBYID",
                "@Id", id
            );

            if (dt.Rows.Count > 0)
            {
                return AdoHelper.ConvertDataTable<AcademicRecord>(dt)[0];
            }

            return null;
        }

        // INSERT / UPDATE
        public bool SaveAcademicRecord(AcademicRecord model)
        {
            int row = _adoHelper.ExecNonQueryProc(
                "sp_AcademicRecord_CRUD",

                "@Action", model.Id == 0 ? "INSERT" : "UPDATE",
                "@Id", model.Id,
                "@EmployeeId", model.EmployeeId,

                "@Qualification", model.Qualification,
                "@Institution", model.Institution,
                "@MajorSubjects", model.MajorSubjects,
                "@Grade", model.Grade,
                "@Country", model.Country,
                "@City", model.City,
                "@Percentage", model.Percentage,
                "@PassingYear", model.PassingYear,
                "@CGPA", model.CGPA,
                "@DocumentImage", model.DocumentImage
            );

            return row >= -1;
        }

        // DELETE
        public bool DeleteAcademicRecord(int id)
        {
            int row = _adoHelper.ExecNonQueryProc(
                "sp_AcademicRecord_CRUD",
                "@Action", "DELETE",
                "@Id", id
            );

            return row >= -1;
        }
    }
}