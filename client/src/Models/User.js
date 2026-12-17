export class User {
  constructor (data) {
    Object.assign(this, data);
  }

  get isAdmin () {
    return this.role?.split(',').includes('admin') ?? false;
  }
}
