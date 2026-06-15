using Employee_managment.Services;
using Employee_managment.Models;
using System.Web.Mvc;

namespace Employee_managment.Controllers
{
    public class RoleController : Controller
    {
        private RoleDal _roleDal;

        public RoleController()
        {
            _roleDal = new RoleDal();
        }

        // Main View
        public ActionResult Index()
        {
            return View();
        }

        // GET ALL ROLES
        [HttpGet]
        public JsonResult GetRoles()
        {
            var data = _roleDal.GetRoles();
            return Json(data, JsonRequestBehavior.AllowGet);
        }

        // GET ROLE BY ID
        [HttpGet]
        public JsonResult GetRoleById(int id)
        {
            var data = _roleDal.GetRoleById(id);
            return Json(data, JsonRequestBehavior.AllowGet);
        }

        // INSERT / UPDATE ROLE
        [HttpPost]
        public JsonResult SaveRole(roleModel role)
        {
            if (role == null || string.IsNullOrEmpty(role.RoleName))
            {
                return Json(new
                {
                    success = false,
                    message = "Invalid data payload received."
                });
            }

            bool isUpdate = role.RoleId > 0;
            bool result = _roleDal.SaveRole(role);

            if (result)
            {
                return Json(new
                {
                    success = true,
                    message = isUpdate
                        ? "Role updated successfully."
                        : "Role created successfully."
                });
            }

            return Json(new
            {
                success = false,
                message = "Database operation failed."
            });
        }

        // DELETE ROLE
        [HttpPost]
        public JsonResult DeleteRole(int id)
        {
            if (id <= 0)
            {
                return Json(new
                {
                    success = false,
                    message = "Invalid Role ID."
                });
            }

            bool result = _roleDal.DeleteRole(id);

            if (result)
            {
                return Json(new
                {
                    success = true,
                    message = "Role deleted successfully."
                });
            }

            return Json(new
            {
                success = false,
                message = "Delete operation failed."
            });
        }
    }
}