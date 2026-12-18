import { useEffect, useState } from "react";
import { cachedFetch } from "@/lib/cache";
import { PLACEHOLDER_PERSON_IMAGE } from "@/services/images.service";
import { listPeople, type PersonCategory } from "@/services/people.service";

export interface PublicPersonItem {
  name: string;
  role?: string;
  description?: string;
  bio?: string;
  image: string;
}

export function useSchoolPeople<T extends PublicPersonItem>(
  category: PersonCategory,
  fallback: T[]
): PublicPersonItem[] {
  const [people, setPeople] = useState<PublicPersonItem[]>(fallback);

  useEffect(() => {
    cachedFetch(`people_${category}`, () => listPeople(category), [], 15_000).then(
      (remote) => {
        if (remote.length > 0) {
          setPeople(
            remote.map((r) => ({
              name: r.name,
              role: r.role,
              description: r.bio,
              bio: r.bio,
              image:
                r.image_url && !r.image_url.startsWith("blob:")
                  ? r.image_url
                  : PLACEHOLDER_PERSON_IMAGE,
            }))
          );
        }
      }
    );
  }, [category]);

  return people;
}
