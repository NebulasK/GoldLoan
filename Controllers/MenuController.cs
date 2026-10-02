using ICMS.Filters;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

public class MenuController : Controller
{
    private readonly IConfiguration _configuration;
    private readonly EncryptionService _encryptionService;

    public MenuController(IConfiguration configuration, EncryptionService encryptionService)
    {
        _configuration = configuration;
        _encryptionService = encryptionService;
    }

    [HttpGet]
    public JsonResult GetMenu(string roleCode)
    {
        var data = new List<object>();

        string roleCodeText = _encryptionService.Decrypt(roleCode);


        //int roleCode = HttpContext.Session.GetInt32("RoleCode") ?? 0;

        using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
        {
            using (SqlCommand cmd = new SqlCommand("DashboardGetMenu", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@RoleCode", roleCodeText);
                cmd.Parameters.AddWithValue("@PageCode", 1);
                cmd.CommandTimeout = 300; // 5 minutes

                con.Open();

                SqlDataReader dr = cmd.ExecuteReader();

                while (dr.Read())
                {
                    data.Add(new
                    {
                        MENU_GRPCODE = dr["MENU_GRPCODE"],
                        ROLENAME = dr["RoleName"],
                        MENU_GRPNAME = dr["MENU_GRPNAME"].ToString(),
                        MENU_NAME = dr["MENU_NAME"].ToString(),
                        CONTROLLER = dr["CONTROLLER"].ToString(),
                        ACTION_NAME = dr["ACTION_NAME"].ToString(),
                        MENU_URL = dr["MENU_URL"].ToString(),
                        ICON_CLASS = dr["ICON_CLASS"].ToString(),
                        SR_NO = dr["SR_NO"]
                    });
                }
            }
        }

        return Json(data);
    }

}