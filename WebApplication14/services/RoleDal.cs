using Employee_managment.Models;
using PublicationDealersAPI.DBConnection;
using System.Collections.Generic;
using System.Data;

namespace Employee_managment.Services
{
    public class RoleDal
    {
        private AdoHelper _adoHelper;

        public RoleDal()
        {
            _adoHelper = new AdoHelper();
        }

        // GET ALL ROLES
        public List<roleModel> GetRoles()
        {
            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_JobCRUD",
                "@Action", "GETALL"
            );

            return AdoHelper.ConvertDataTable<roleModel>(dt);
        }

        // GET ROLE BY ID
        public roleModel GetRoleById(int id)
        {
            DataTable dt = _adoHelper.ExecDataTableProc(
                "sp_JobCRUD",
                "@Action", "GETBYID",
                "@RoleId", id
            );

            if (dt.Rows.Count > 0)
            {
                return AdoHelper.ConvertDataTable<roleModel>(dt)[0];
            }

            return null;
        }

        // INSERT / UPDATE
        public bool SaveRole(roleModel role)
        {
            int row = _adoHelper.ExecNonQueryProc(
                "sp_JobCRUD",
                "@Action", role.RoleId == 0 ? "INSERT" : "UPDATE",
                "@RoleId", role.RoleId,
                "@RoleName", role.RoleName,
                "@Description", role.Description
            );

            return row > 0;
        }

        // DELETE
        public bool DeleteRole(int id)
        {
            int row = _adoHelper.ExecNonQueryProc(
                "sp_JobCRUD",
                "@Action", "DELETE",
                "@RoleId", id
            );

            return row > 0;
        }
    }
}