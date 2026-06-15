using CrystalDecisions.CrystalReports.Engine;
using CrystalDecisions.Shared;
using Employee_managment.Models;
using EmployeeCrud.DAL;
using System.Data;
using System.Data.SqlClient;
using System.IO;
using System.Web;  
using System;
using System.Linq;
using System.Web.Mvc;

namespace EmployeeCrud.Controllers
{
    public class EmployeeController : Controller
    {
        private EmployeeDAL _employeeDAL;

        public EmployeeController()
        {
            _employeeDAL = new EmployeeDAL();
        }

        public ActionResult Index()
        {
            return View();
        }

        // GET ALL EMPLOYEES
        [HttpGet]
        public JsonResult GetEmployees()
        {
            var data = _employeeDAL.GetEmployees();

            return Json(data, JsonRequestBehavior.AllowGet);
        }

        // GET EMPLOYEE BY ID
        [HttpGet]
        public JsonResult GetEmployeeById(int id)
        {
            var data = _employeeDAL.GetEmployeeById(id);

            if (data == null)
                return Json(null, JsonRequestBehavior.AllowGet);

            // Convert byte[] image to base64 data URI so JS can use it directly as <img src>
            string imageDataUri = null;
            if (data.image != null && data.image.Length > 0)
            {
                string base64 = Convert.ToBase64String(data.image);
                imageDataUri = "data:image/png;base64," + base64;
            }

            return Json(new
            {
                data.EmployeeId,
                data.EmployeeName,
                data.FatherName,
                data.CNIC,
                data.DateOfBirth,
                data.Gender,
                data.PhoneNo,
                data.RoleId,
                data.SmsStatus,
                data.RoleName,
                data.Description,
                image = imageDataUri
            }, JsonRequestBehavior.AllowGet);
        }



        // SAVE (INSERT / UPDATE)
        [HttpPost]
        public JsonResult SaveEmployee()
        {
            try
            {
                int employeeId = 0;
                int.TryParse(Request.Form["EmployeeId"], out employeeId);

                int roleId = 0;
                int.TryParse(Request.Form["RoleId"], out roleId);

                var model = new CreateEmployeeModel
                {
                    EmployeeId = employeeId,
                    EmployeeName = Request.Form["EmployeeName"],
                    FatherName = Request.Form["FatherName"],
                    CNIC = Request.Form["CNIC"],
                    DateOfBirth = string.IsNullOrEmpty(Request.Form["DateOfBirth"])
                        ? (DateTime?)null
                        : DateTime.Parse(Request.Form["DateOfBirth"]),
                    Gender = Request.Form["Gender"],
                    PhoneNo = Request.Form["PhoneNo"],
                    RoleId = roleId,
                    SmsStatus = Request.Form["SmsStatus"]
                };

                // Image Upload
                HttpPostedFileBase file = Request.Files["EmployeeImage"];

                if (file != null && file.ContentLength > 0)
                {
                    var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
                    var ext = Path.GetExtension(file.FileName).ToLower();

                    if (!allowedExtensions.Contains(ext))
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Only jpg, jpeg, png and gif files are allowed."
                        });
                    }

                    if (file.ContentLength > 5 * 1024 * 1024)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Image size must be less than 5 MB."
                        });
                    }

                    using (var binaryReader = new BinaryReader(file.InputStream))
                    {
                        model.image = binaryReader.ReadBytes(file.ContentLength);
                    }
                }

                // Validation
                if (string.IsNullOrWhiteSpace(model.EmployeeName))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Employee Name is required."
                    });
                }

                if (!string.IsNullOrWhiteSpace(model.CNIC) &&
                    model.CNIC.Length != 15)
                {
                    return Json(new
                    {
                        success = false,
                        message = "CNIC format must be 00000-0000000-0"
                    });
                }

                bool result = _employeeDAL.SaveEmployee(model);

                return Json(new
                {
                    success = result,
                    message = result
                        ? (model.EmployeeId > 0
                            ? "Employee updated successfully!"
                            : "Employee saved successfully!")
                        : "Database operation failed."
                });
            }
            catch (SqlException sqlEx) when (sqlEx.Number == 2627 || sqlEx.Number == 2601)
            {
                // Unique key constraint violation — CNIC already exists
                return Json(new
                {
                    success = false,
                    message = "An employee with this CNIC already exists. Please use a different CNIC."
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
        // DELETE
        [HttpPost]
        public JsonResult DeleteEmployee(int id)
        {
            if (id <= 0)
            {
                return Json(new
                {
                    success = false,
                    message = "Invalid Employee ID"
                });
            }

            bool result = _employeeDAL.DeleteEmployee(id);

            return Json(new
            {
                success = result,
                message = result
                    ? "Deleted Successfully"
                    : "Delete Failed"
            });
        }

       
        // CRYSTAL REPORT
       
        public ActionResult EmployeeReport(int id)
        {
            DataTable dt = _employeeDAL.GetEmployeeReportById(id);

            ReportDocument rd = new ReportDocument();

            rd.Load(Server.MapPath("~/Reports/NdReport.rpt"));
            rd.Refresh();
            rd.SetDataSource(dt);

            try { rd.SetParameterValue("@EmpId", id); } catch { }
            try { rd.SetParameterValue("EmpId", id); } catch { }
            try { rd.SetParameterValue("@EmpId", id, "accdmicRecord"); } catch { }

            Stream stream = rd.ExportToStream(
                ExportFormatType.PortableDocFormat);

            stream.Seek(0, SeekOrigin.Begin);

            return File(
                stream,
                "application/pdf",
                "Employee_" + id + ".pdf");
        }
    }
}