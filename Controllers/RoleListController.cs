using ICMS.ViewModels;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class RoleListController : Controller
    {
        private readonly IConfiguration _configuration;

        public RoleListController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public IActionResult RoleList()
        {
            return View("~/Views/Configuration/RoleList.cshtml");
        }

        public IActionResult AssignRole()
        {
            return View("~/Views/Configuration/AssignRole.cshtml");
        }

        [HttpGet]
        public IActionResult GetRoleMenu()
        {
            try
            {
                List<AssignRoleGroupVM> model = new List<AssignRoleGroupVM>();
                string connectionString = _configuration.GetConnectionString("CAMSConnection");
                using (SqlConnection con = new SqlConnection(connectionString))
                {
                    con.Open();
                    using (SqlCommand cmd = new SqlCommand("DashboardGetRoleMenu", con))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                int groupCode = Convert.ToInt32(reader["MENU_GRPCODE"]);
                                var group = model.FirstOrDefault(x => x.GroupCode == groupCode);
                                if (group == null)
                                {
                                    group = new AssignRoleGroupVM
                                    {
                                        GroupCode = groupCode,
                                        GroupName = reader["MENU_GRPNAME"]?.ToString(),
                                        Menus = new List<AssignRoleMenuVM>()
                                    };
                                    model.Add(group);
                                }
                                group.Menus.Add(new AssignRoleMenuVM
                                {
                                    MenuCode = Convert.ToInt32(reader["MENU_CODE"]),
                                    MenuName = reader["MENU_NAME"]?.ToString(),
                                    IsAssigned = false
                                });
                            }
                        }
                    }
                }
                return Ok(model);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error while loading role menu.",
                    error = ex.Message
                });
            }
        }

        [HttpPost]
        public JsonResult SaveRole(string roleName, string menuString)
        {
            try
            {
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(@"INSERT INTO MST_ROLES (RoleName, MenuStringNew, Status) VALUES (@RoleName, @MenuString, @Status )", con))
                    {
                        cmd.Parameters.AddWithValue("@RoleName", roleName);
                        cmd.Parameters.AddWithValue("@MenuString", menuString);
                        cmd.Parameters.AddWithValue("@Status", DBNull.Value);

                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new
                {
                    success = true,
                    message = "Role saved successfully."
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

        [HttpGet]
        public JsonResult GetRoleList()
        {
            var data = new List<object>();

            string query = @"select * from MST_ROLES";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                CODE = rdr["Code"].ToString(),
                                ROLENAME = rdr["RoleName"].ToString(),
                                MENUSTRING = rdr["MenuStringNew"].ToString(),
                                STATUS = rdr["Status"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpPost]
        public JsonResult UpdateRole(string roleName, string menuString, string code)
        {
            try
            {

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(@"UPDATE MST_ROLES SET RoleName = @RoleName, MenuStringNew = @MenuString WHERE Code = @Code", con))
                    {
                        cmd.Parameters.AddWithValue("@RoleName", roleName);
                        cmd.Parameters.AddWithValue("@MenuString", menuString);
                        cmd.Parameters.AddWithValue("@Code", code);

                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new
                {
                    success = true,
                    message = "Role updated successfully."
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

    }
}