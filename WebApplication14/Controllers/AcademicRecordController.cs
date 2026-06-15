using Employee_managment.Models;
using EmployeeCrud.DAL;
using System;
using System.IO;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace EmployeeCrud.Controllers
{
    public class AcademicRecordController : Controller
    {
        private AcademicRecordDAL _academicDAL;

        public AcademicRecordController()
        {
            _academicDAL = new AcademicRecordDAL();
        }

        public ActionResult Index()
        {
            return View();
        }

        [HttpGet]
        public JsonResult GetAcademicRecords(int? employeeId = null)
        {
            var data = _academicDAL.GetAcademicRecords(employeeId);
            return Json(data, JsonRequestBehavior.AllowGet);
        }

        [HttpGet]
        public JsonResult GetAcademicRecordById(int id)
        {
            var data = _academicDAL.GetAcademicRecordById(id);
            return Json(data, JsonRequestBehavior.AllowGet);
        }

        // INSERT / UPDATE - Read from Request.Form and Request.Files directly
        [HttpPost]
        public JsonResult SaveAcademicRecord()
        {
            // Read form values manually from Request.Form
            int id = 0;
            int.TryParse(Request.Form["Id"], out id);

            int employeeId = 0;
            int.TryParse(Request.Form["EmployeeId"], out employeeId);

            decimal? percentage = null;
            if (!string.IsNullOrEmpty(Request.Form["Percentage"]))
            {
                decimal p;
                if (decimal.TryParse(Request.Form["Percentage"], out p))
                    percentage = p;
            }

            int? passingYear = null;
            if (!string.IsNullOrEmpty(Request.Form["PassingYear"]))
            {
                int py;
                if (int.TryParse(Request.Form["PassingYear"], out py))
                    passingYear = py;
            }

            decimal? cgpa = null;
            if (!string.IsNullOrEmpty(Request.Form["CGPA"]))
            {
                decimal c;
                if (decimal.TryParse(Request.Form["CGPA"], out c))
                    cgpa = c;
            }

            var model = new AcademicRecord
            {
                Id = id,
                EmployeeId = employeeId,
                Qualification = Request.Form["Qualification"],
                Institution = Request.Form["Institution"],
                MajorSubjects = Request.Form["MajorSubjects"],
                Grade = Request.Form["Grade"],
                Country = Request.Form["Country"],
                City = Request.Form["City"],
                Percentage = percentage,
                PassingYear = passingYear,
                CGPA = cgpa,
                DocumentImage = Request.Form["DocumentImage"]
            };

            // Handle file upload
            HttpPostedFileBase file = Request.Files["DocumentFile"];
            string imagePath = model.DocumentImage; // Keep existing if updating

            if (file != null && file.ContentLength > 0)
            {
                // Validate file
                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".pdf" };
                var ext = Path.GetExtension(file.FileName).ToLower();

                if (!allowedExtensions.Contains(ext))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Only image files (jpg, png, gif) and PDF are allowed"
                    });
                }

                if (file.ContentLength > 5 * 1024 * 1024) // 5MB limit
                {
                    return Json(new
                    {
                        success = false,
                        message = "File size must be less than 5MB"
                    });
                }

                // Save file to server
                string folderPath = Server.MapPath("~/Uploads/AcademicDocuments/");

                // Create folder if doesn't exist
                if (!Directory.Exists(folderPath))
                {
                    Directory.CreateDirectory(folderPath);
                }

                // Generate unique filename
                string fileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(file.FileName);
                string fullPath = Path.Combine(folderPath, fileName);

                file.SaveAs(fullPath);
                imagePath = "/Uploads/AcademicDocuments/" + fileName;
            }

            // Set the image path to model
            model.DocumentImage = imagePath;

            // Validation
            if (model.EmployeeId <= 0)
            {
                return Json(new
                {
                    success = false,
                    message = "Please select Employee"
                });
            }

            if (string.IsNullOrWhiteSpace(model.Qualification))
            {
                return Json(new
                {
                    success = false,
                    message = "Qualification is required"
                });
            }

            if (model.PassingYear.HasValue && (model.PassingYear.Value < 1900 || model.PassingYear.Value > 2100))
            {
                return Json(new
                {
                    success = false,
                    message = "Passing Year must be between 1900 and 2100"
                });
            }

            if (model.Percentage.HasValue && (model.Percentage.Value < 0 || model.Percentage.Value > 100))
            {
                return Json(new
                {
                    success = false,
                    message = "Percentage must be between 0 and 100"
                });
            }

            if (model.CGPA.HasValue && (model.CGPA.Value < 0 || model.CGPA.Value >= 100))
            {
                return Json(new
                {
                    success = false,
                    message = "CGPA must be between 0 and 99.99"
                });
            }

            bool result = _academicDAL.SaveAcademicRecord(model);

            return Json(new
            {
                success = result,
                message = result
                    ? "Academic Record Saved Successfully"
                    : "Something went wrong"
            });
        }

        [HttpPost]
        public JsonResult DeleteAcademicRecord(int id)
        {
            if (id <= 0)
            {
                return Json(new
                {
                    success = false,
                    message = "Invalid Record ID"
                });
            }

            // Optional: Delete physical file too
            var record = _academicDAL.GetAcademicRecordById(id);
            if (record != null && !string.IsNullOrEmpty(record.DocumentImage))
            {
                string fullPath = Server.MapPath("~" + record.DocumentImage);
                if (System.IO.File.Exists(fullPath))
                {
                    System.IO.File.Delete(fullPath);
                }
            }

            bool result = _academicDAL.DeleteAcademicRecord(id);

            return Json(new
            {
                success = result,
                message = result
                    ? "Deleted Successfully"
                    : "Delete Failed"
            });
        }
    }
}