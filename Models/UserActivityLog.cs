
namespace ICMS.Models
{
    public class UserActivityLog
    {
        public int User_Id { get; set; }

        public int Role_Code { get; set; }

        public string Activity_Type { get; set; }

        public string Controller_Name { get; set; }

        public string Action_Name { get; set; }

        public string Page_URL { get; set; }

        public string IP_Address { get; set; }

        public string Browser_Info { get; set; }
    }
}
