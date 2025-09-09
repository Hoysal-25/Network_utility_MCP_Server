import dns from 'node:dns/promises';

export type DnsType = 'A'|'AAAA'|'CNAME'|'MX'|'TXT'|'NS'|'SOA'|'ANY';

export async function dnsLookup(host: string, type: DnsType | undefined = 'A'): Promise<any> {
  const t = (type || 'A').toUpperCase() as DnsType;
  switch (t) {
    case 'A': return dns.resolve4(host);
    case 'AAAA': return dns.resolve6(host);
    case 'CNAME': return dns.resolveCname(host);
    case 'MX': return dns.resolveMx(host);
    case 'TXT': return dns.resolveTxt(host);
    case 'NS': return dns.resolveNs(host);
    case 'SOA': return dns.resolveSoa(host);
    case 'ANY':
      const [a, aaaa, cname, mx, txt, ns, soa] = await Promise.allSettled([
        dns.resolve4(host), dns.resolve6(host), dns.resolveCname(host),
        dns.resolveMx(host), dns.resolveTxt(host), dns.resolveNs(host), dns.resolveSoa(host)
      ]);
      return {
        A: a.status === 'fulfilled' ? a.value : null,
        AAAA: aaaa.status === 'fulfilled' ? aaaa.value : null,
        CNAME: cname.status === 'fulfilled' ? cname.value : null,
        MX: mx.status === 'fulfilled' ? mx.value : null,
        TXT: txt.status === 'fulfilled' ? txt.value : null,
        NS: ns.status === 'fulfilled' ? ns.value : null,
        SOA: soa.status === 'fulfilled' ? soa.value : null,
      };
    default:
      throw new Error(`Unsupported DNS type: ${type}`);
  }
}
