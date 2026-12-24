import {describe,it,expect} from 'vitest';
import {adSchema,optionsSchema,clickRate,socialLink,whatsappLink,businessSchema,productSchema} from '@/lib/valrex';
describe('Valrex business rules',()=>{
 const ad={headline:'Discover us',text:'Meet your next favourite.',target_category:'Fashion',target_city:'Lagos',published:true};
 it('limits ad headlines to 50 characters',()=>{expect(adSchema.safeParse({...ad,headline:'a'.repeat(50)}).success).toBe(true);expect(adSchema.safeParse({...ad,headline:'a'.repeat(51)}).success).toBe(false);});
 it('limits ad text to 100 characters',()=>{expect(adSchema.safeParse({...ad,text:'a'.repeat(100)}).success).toBe(true);expect(adSchema.safeParse({...ad,text:'a'.repeat(101)}).success).toBe(false);});
 it('requires exactly three AI choices',()=>{const o={headline:'Hello',text:'Discover us'};expect(optionsSchema.safeParse({options:[o,o,o]}).success).toBe(true);expect(optionsSchema.safeParse({options:[o,o]}).success).toBe(false);});
 it('calculates click rate with a zero-impression fallback',()=>{expect(clickRate(25,200)).toBe(12.5);expect(clickRate(0,0)).toBe(0);});
 it('allows only the requested target categories and cities',()=>{expect(adSchema.safeParse({...ad,target_city:'London'}).success).toBe(false);expect(adSchema.safeParse({...ad,target_category:'Cars'}).success).toBe(false);});
 it('opens social profiles directly and rejects unsafe handles',()=>{expect(socialLink('tiktok','@valrex')).toBe('https://www.tiktok.com/@valrex');expect(socialLink('instagram','javascript:alert(1)')).toBe('');});
 it('prefills an encoded WhatsApp enquiry',()=>{const url=new URL(whatsappLink({name:'A & B',whatsapp:'2348012345678'}));expect(url.hostname).toBe('wa.me');expect(url.pathname).toBe('/2348012345678');expect(url.searchParams.get('text')).toBe('Hello A & B, I found your business on Valrex and would like to know more.');});
 it('rejects negative product prices',()=>{expect(productSchema.safeParse({name:'Adire shirt',price:25000}).success).toBe(true);expect(productSchema.safeParse({name:'Adire shirt',price:-1}).success).toBe(false);});
});
