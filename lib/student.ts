import { defaultStudent } from "@/lib/config";

export function ishviStudentInsert() {
  return {
    id: defaultStudent.id,
    name: defaultStudent.name,
    dob: defaultStudent.dob,
    parent_name: defaultStudent.parent_name
  };
}
