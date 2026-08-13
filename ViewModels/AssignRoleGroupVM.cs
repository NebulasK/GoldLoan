namespace ICMS.ViewModels
{
	public class AssignRoleGroupVM
	{
		public int GroupCode { get; set; }
		public string GroupName { get; set; }
		public List<AssignRoleMenuVM> Menus { get; set; } = new();
	}
}
