import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'student@example.com';
  const existing = await prisma.user.findUnique({ where: { email } });

  if (!existing) {
    const passwordHash = await bcrypt.hash('Student123!', 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: 'Алексей Студент',
        fontSize: 1.0,
        dyslexiaMode: false,
      },
    });

    await prisma.document.create({
      data: {
        userId: user.id,
        title: 'Статья 451 ГК РФ: Изменение и расторжение договора',
        originalText:
          'Существенное изменение обстоятельств, из которых стороны исходили при заключении договора, является основанием для его изменения или расторжения, если иное не предусмотрено договором или не вытекает из его существа. Изменение обстоятельств признаётся существенным, когда они изменились настолько, что, если бы стороны могли это разумно предвидеть, договор вообще не был бы ими заключён или был бы заключён на значительно отличающихся условиях (п. 1 ст. 451 ГК РФ).',
        sourceType: 'text',
        simplifiedText:
          '<h2>Когда договор можно изменить или расторгнуть</h2><p>Согласно п. 1 ст. 451 ГК РФ, договор можно изменить или расторгнуть, если обстоятельства сильно поменялись по сравнению с моментом его подписания.</p><p>Изменение считается существенным, если стороны заранее не могли его предсказать, а если бы знали о нём, то вообще не подписали бы договор или выбрали бы совсем другие условия.</p>',
        glossary: [
          {
            term: 'Существенное изменение обстоятельств',
            definition:
              'Ситуация, которая изменилась так сильно, что при знании о ней заранее стороны не заключили бы договор.',
            needsReview: false,
          },
          {
            term: 'Расторжение договора',
            definition: 'Официальное прекращение действия договора между сторонами.',
            needsReview: false,
          },
        ],
        factChecks: [
          {
            fact: 'п. 1 ст. 451 ГК РФ',
            type: 'contract_reference',
            status: 'kept',
            note: '',
          },
        ],
        structure: [{ heading: 'Когда договор можно изменить или расторгнуть', level: 2 }],
        simplificationLevel: 'student',
        wordCount: 58,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
