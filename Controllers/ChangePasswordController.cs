using DocumentFormat.OpenXml.EMMA;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class ChangePasswordController : Controller
    {
        private readonly IConfiguration _configuration;

        public ChangePasswordController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult ChangePassword()
        {
            return View("~/Views/Utility/ChangePassword.cshtml");
        }

        [HttpGet]
        public JsonResult CheckOldPasswordCorect(string UserCode, string OldPass)
        {
            var data = 0;

            string query = @"Select Password From MST_USER Where Code=@UserCode";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@UserCode", UserCode);

                    con.Open();

                    object result = cmd.ExecuteScalar();

                    if (OldPass != result)
                    {
                        data = 1;
                    }
                }
            }

            return Json(data);
        }

        // Save and Update ADComment
        [HttpPost]
        public IActionResult AddEditADComment(string UserCode, string OldPass, string NewPass)
        {
            try
            {
                string query = @"Update MST_USER Set Password=@NewPass Where Code =@UserCode";                   

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@NewPass", NewPass);
                        cmd.Parameters.AddWithValue("@UserCode", UserCode);

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "Comment updated successfully."
                            });
                        }
                        else
                        {
                            return Ok(new
                            {
                                success = false,
                                message = "No record was affected."
                            });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}
