using my.user.mgt as db from '../db/model';

@path: '/user'
service UserService {

    entity UserManagement as projection on db.UserManagement;

    entity CustomerProjects as projection on db.CustomerProjects;

    entity SupplierProjects as projection on db.SupplierProjects;

}
