using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class AccountController : Controller
    {
        private readonly IConfiguration _configuration;

        public AccountController(IConfiguration configuration)
        {
            _configuration = configuration;
        }
        public IActionResult Login()
        {
            return View();
        }

        [HttpPost]
        public IActionResult Login(string EMail, string Password)
        {
            string connStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(connStr))
            {
                con.Open();

                if(EMail == "" || Password == "" || EMail == null || Password == null)
                {
                    ViewBag.Error = "Email Or Password Is Blank";
                    return View();
                }

                string query = @"SELECT *
                             FROM mst_user
                             WHERE EMail = @EMail
                             AND Password = @Password
                             AND Is_Active = 1";

                SqlCommand cmd = new SqlCommand(query, con);

                cmd.Parameters.AddWithValue("@EMail", EMail);
                cmd.Parameters.AddWithValue("@Password", Password);

                SqlDataReader dr = cmd.ExecuteReader();

                if (dr.Read())
                {
                    string userCode = dr["Code"].ToString();

                    TempData["GlobalLogin"] = userCode;

                    return RedirectToAction("Index", "Dashboard");
                }

                ViewBag.Error = "Invalid Email Or Password";
                return View();
            }
        }
    }
}
