using ICMS.Comman;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using ICMS.Comman;

namespace ICMS.Controllers
{
    public class ADUserController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public ADUserController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult ADUser()
        {
            return View("~/Views/Configuration/ADUser.cshtml");
        }

        // Code Page Routing
        public IActionResult ADUserAddEdit()
        {
            return View("~/Views/Configuration/ADUserAddEdit.cshtml");
        }

        // Load all ADUser Data
        [HttpGet]
        public JsonResult GetListADUser()
        {
            var data = new List<object>();

            string query = @"SELECT *,(case when  Is_Active = 1 then 'Active' else 'InActive' end ) as strStatus from [User] order by Name";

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
                                ID = rdr["Id"].ToString(),
                                NAME = rdr["Name"].ToString(),
                                LOGIN = rdr["Login"].ToString(),
                                ISACTIVE = rdr["Is_Active"].ToString(),
                                STRSTATUS = rdr["strStatus"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load Code wise ADUser
        [HttpGet]
        public JsonResult GetADUserData(int code)
        {
            var data = new List<object>();

            string query = @"select * from [User] Where Id = @SrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@SrNo", code);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                ID = rdr["Id"].ToString(),
                                NAME = rdr["Name"].ToString(),
                                LOGIN = rdr["Login"].ToString(),
                                ISACTIVE = rdr["Is_Active"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Save and Update ADUser
        [HttpPost]
        public IActionResult AddEditADUser(string Name, string Login, string IsActive, int editUserCode)
        {
            try
            {
                string query = editUserCode == 0
                    ? "select  Login from [User] where Login = @Login"
                    : "select  Login from [User] where Login =@Login AND Id<>@Id";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    // Check for duplicate comment
                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@Login", Login);
                        cmd.Parameters.AddWithValue("@Id", editUserCode);

                        SqlDataReader rdr = cmd.ExecuteReader();

                        if (rdr.HasRows)
                        {
                            rdr.Close();

                            return Ok(new
                            {
                                success = false,
                                message = "Login already exists."
                            });
                        }

                        rdr.Close();
                    }

                    // Insert or Update
                    string operation = editUserCode == 0
                            ? @"INSERT INTO [User] (Name, Login, Password, RoleId, CreatedDate, CreatedById, Is_Active) VALUES (@Name, @Login, @Password, 1, GETDATE(), 0, @IsActive)"
                            : @"UPDATE [User] SET Name = @Name, Login = @Login,  Password = @Password,  Is_Active = @IsActive WHERE Id = @editUserCode";

                    using (SqlCommand cmd = new SqlCommand(operation, con))
                    {
                        cmd.Parameters.AddWithValue("@Name", Name);
                        cmd.Parameters.AddWithValue("@Login", Login);
                        cmd.Parameters.AddWithValue("@Password", AESEncryption.Encrypt("secure123"));
                        cmd.Parameters.AddWithValue("@IsActive", IsActive);

                        if (editUserCode != 0)
                        {
                            cmd.Parameters.AddWithValue("@editUserCode", editUserCode);
                        }

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = editUserCode == 0
                                    ? "Login saved successfully."
                                    : "Login updated successfully."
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

        // Password Decrypt
        // GET /ADUser/DecryptPassword?encryptedPassword=oloFuaCFf2WM/TZkyjLLkA==
        [HttpGet]
        public IActionResult DecryptPassword(string encryptedPassword)
        {
            try
            {
                string decryptedPassword = AESEncryption.Decrypt(encryptedPassword);

                return Ok(new
                {
                    success = true,
                    password = decryptedPassword
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}
