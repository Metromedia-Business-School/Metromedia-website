import { useEffect, useState } from "react";
import { cachedFetch } from "@/lib/cache";
import { listProgrammes, type ProgrammeRecord } from "@/services/programmes.service";

export function useRemoteProgrammes(): ProgrammeRecord[] {
  const [remote, setRemote] = useState<ProgrammeRecord[]>([]);

  useEffect(() => {
    cachedFetch("programmes", listProgrammes, [], 15_000).then((data) => {
      if (data.length > 0) setRemote(data);
    });
  }, []);

  return remote;
}
