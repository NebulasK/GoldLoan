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


    //[HttpGet]
    //public IActionResult GetMenu()
    //{
    //    List<object> menuList = new List<object>();

    //    using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
    //    {
    //        SqlCommand cmd = new SqlCommand(@"
    //        SELECT 
    //            G.MENU_GRPCODE,
    //            G.MENU_GRPNAME,
    //            G.IMAGE_NAME,
    //            M.MENU_CODE,
    //            M.MENU_NAME,
    //            M.CONTROLLER,
    //            M.ACTION_NAME,
    //            M.MENU_URL,
    //            M.ICON_CLASS,
    //            M.SR_NO
    //        FROM MST_MENU_GROUP G
    //        INNER JOIN MST_MENU_ITEM M
    //            ON G.MENU_GRPCODE = M.MENU_GRPCODE
    //        WHERE M.IS_ACTIVE = 1
    //        ORDER BY G.SR_NO, M.SR_NO
    //    ", con);

    //        con.Open();

    //        SqlDataReader dr = cmd.ExecuteReader();

    //        while (dr.Read())
    //        {
    //            menuList.Add(new
    //            {
    //                MENU_GRPCODE = dr["MENU_GRPCODE"],
    //                MENU_GRPNAME = dr["MENU_GRPNAME"].ToString(),
    //                MENU_NAME = dr["MENU_NAME"].ToString(),
    //                CONTROLLER = dr["CONTROLLER"].ToString(),
    //                ACTION_NAME = dr["ACTION_NAME"].ToString(),
    //                MENU_URL = dr["MENU_URL"].ToString(),
    //                ICON_CLASS = dr["ICON_CLASS"].ToString(),
    //                SR_NO = dr["SR_NO"]
    //            });
    //        }
    //    }

    //    return Json(menuList);
    //}
}