using System.ComponentModel.DataAnnotations;

namespace Employee_managment.Models
{
    public class roleModel
    {
        public int RoleId { get; set; }

        public string RoleName { get; set; }

        public string Description { get; set; }
    }
}